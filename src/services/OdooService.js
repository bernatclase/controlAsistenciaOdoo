/**
 * OdooService.js
 * Service to handle JSON-RPC communication with Odoo Community.
 */

// Configuration - In a real app, these might be dynamic or environment variables
const PROTOCOL = 'https'; // Using https by default, can be changed.
// NOTE: For Android Emulator, use '10.0.2.2' instead of localhost if running locally.
// For real device, use the LAN IP.
// The user didn't specify the URL, so we'll likely need to ask or provide a config constant.
// For now, I'll export a configure function or use a default that can be overridden.

let BASE_URL = 'http://10.0.2.2:8070'; // Default for android emulator
let CURRENT_DB = '';

export const configureOdoo = (url, db) => {
    // Basic cleanup of url
    BASE_URL = url.replace(/\/$/, "");
    CURRENT_DB = db;
};

/**
 * Generic JSON-RPC 2.0 Call
 * @param {string} endpoint - '/jsonrpc' usually
 * @param {string} method - 'call'
 * @param {object} params - RPC params
 */
const rpcCall = async (params) => {
    try {
        const payload = {
            jsonrpc: "2.0",
            method: "call",
            params: params,
            id: new Date().getTime()
        };

        console.log(`[OdooService] Request to ${BASE_URL}/jsonrpc:`, JSON.stringify(payload));

        const response = await fetch(`${BASE_URL}/jsonrpc`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (data.error) {
            console.error('[OdooService] RPC Error:', data.error);
            throw new Error(data.error.data.message || data.error.message || 'Odoo Error');
        }

        return data.result;

    } catch (error) {
        console.error('[OdooService] Network/Fetch Error:', error);
        throw error;
    }
};

/**
 * Authenticate User
 * Uses standard 'common' service login.
 */
export const authenticate = async (email, password) => {
    if (!CURRENT_DB) throw new Error("Database not configured");

    // Params: service, method, args
    // args: [db, login, password]
    const result = await rpcCall({
        service: "common",
        method: "login",
        args: [CURRENT_DB, email, password]
    });

    // Result is uid (int) or false
    if (!result) {
        throw new Error("Invalid Credentials");
    }

    return result; // User ID (uid)
};

/**
 * Generic Execute_KW for model calls
 * Requires uid and password (or empty if session based, but standard JSON-RPC often sends password/uid in execute_kw)
 * HOWEVER, Odoo /jsonrpc endpoint usually maintains session in cookies if we are logging in via /web/session/authenticate.
 * BUT the user specified: 
 * > params: { service: "common", method: "login", args: ... }
 * This implies using the low-level `common` and `object` services, which are stateless and require (db, uid, password) for every call.
 * 
 * Let's implement `execute_kw` which takes (db, uid, password, model, method, args, kwargs).
 */
export const executeKw = async (uid, password, model, method, args = [], kwargs = {}) => {
    return rpcCall({
        service: "object",
        method: "execute_kw",
        args: [CURRENT_DB, uid, password, model, method, args, kwargs]
    });
};

/**
 * Get Employee Data by UID
 * Maps res.users (uid) to hr.employee
 */
export const getEmployee = async (uid, password) => {
    // Search for employee where user_id = uid
    // using search_read
    const employees = await executeKw(uid, password, 'hr.employee', 'search_read', [
        [['user_id', '=', uid]]
    ], {
        fields: ['id', 'name'],
        limit: 1
    });

    if (employees && employees.length > 0) {
        return employees[0];
    }
    return null;
};

/**
 * Get Attendances
 * Returns list of attendances for employee
 */
export const getAttendances = async (uid, password, employeeId) => {
    // model: hr.attendance
    // domain: [['employee_id', '=', employeeId]]
    // order: check_in desc
    return executeKw(uid, password, 'hr.attendance', 'search_read', [
        [['employee_id', '=', employeeId]]
    ], {
        fields: ['id', 'check_in', 'check_out'],
        order: 'check_in desc',
        limit: 50 // Limit to last 50
    });
};

/**
 * Check In
 * In Odoo Community, creating a fresh 'hr.attendance' record with check_in time constitutes a check-in.
 * Or using 'hr.employee' method 'attendance_manual'.
 * 'attendance_manual' returns existing attendance or creates new.
 * Let's use 'attendance_manual' which is safer and handles the specific logic of "toggle".
 * 
 * call: model: hr.employee, method: attendance_manual, args: [[employee_id], 'hr_attendance.hr_attendance_action_my_attendances']
 */
export const toggleAttendance = async (uid, password, employeeId) => {
    // The method signature for attendance_manual usually expects ids as first arg.
    // It returns an action dictionary.

    // NOTE: 'attendance_manual' might update the state.
    // Alternatively, we can manually create a record if we are "in" or write "check_out" if we are "out".
    // But 'attendance_manual' is the standard "kiosk" or "my attendance" way.

    // Let's try to find the current status first to decide?
    // Actually, the requirements say: "checkIn" and "checkOut".
    // If we want manual control:
    // Check In -> create({employee_id: id, check_in: now})
    // Check Out -> write([id], {check_out: now})

    // Let's implement separate checkIn / checkOut for clarity as requested.

    // We assume the caller knows valid check in/out times or we let Odoo default to NOW.
    // Creating hr.attendance with just employee_id defaults check_in to NOW.
    return executeKw(uid, password, 'hr.attendance', 'create', [{
        employee_id: employeeId,
    }]);
};

export const checkOut = async (uid, password, attendanceId) => {
    // Write check_out time. 
    // Usually passing strict date string is good, but if we omit, we might need to pass it.
    // Odoo expects UTC usually.
    // Safer to let server handle it if possible, but 'write' simply writes values.
    // We must generate the timestamp.
    const now = new Date().toISOString().replace('T', ' ').split('.')[0];

    return executeKw(uid, password, 'hr.attendance', 'write', [
        [attendanceId],
        { check_out: now }
    ]);
};
