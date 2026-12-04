
const { pool } = require("../config/db");

// Create a complaint
const create = async (complaint) => {
    const {
        title,
        description,
        category,
        location,
        studentName
    } = complaint;

    const [result] = await pool.execute(
        `INSERT INTO complaints
        (title, description, category, location, student_name, status)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            title.trim(),
            description.trim(),
            category,
            location.trim(),
            studentName.trim(),
            "Pending"
        ]
    );

    const [rows] = await pool.execute(
        `SELECT
            id,
            title,
            description,
            category,
            location,
            student_name AS studentName,
            status,
            created_at AS createdAt,
            updated_at AS updatedAt
        FROM complaints
        WHERE id = ?`,
        [result.insertId]
    );

    return rows[0];
};

// Get all complaints
const findAll = async () => {
    const [rows] = await pool.execute(
        `SELECT
            id,
            title,
            description,
            category,
            location,
            student_name AS studentName,
            status,
            created_at AS createdAt,
            updated_at AS updatedAt
        FROM complaints
        ORDER BY created_at DESC`
    );

    return rows;
};

// Update complaint status
const updateStatus = async (id, status) => {
    const [existing] = await pool.execute(
        "SELECT id FROM complaints WHERE id = ?",
        [id]
    );

    if (existing.length === 0) {
        return null;
    }

    await pool.execute(
        "UPDATE complaints SET status = ? WHERE id = ?",
        [status, id]
    );

    const [rows] = await pool.execute(
        `SELECT
            id,
            title,
            description,
            category,
            location,
            student_name AS studentName,
            status,
            created_at AS createdAt,
            updated_at AS updatedAt
        FROM complaints
        WHERE id = ?`,
        [id]
    );

    return rows[0];
};

module.exports = {
    create,
    findAll,
    updateStatus
};
