
const Complaint = require("../models/Complaint");

// Create a complaint
const createComplaint = async (req, res) => {
    console.log("CREATE COMPLAINT API HIT", req.body);

    try {
        const {
            title,
            description,
            category,
            location,
            studentName
        } = req.body;

        const fields = [
            title,
            description,
            category,
            location,
            studentName
        ];

        if (!fields.every(
            value => typeof value === "string" && value.trim()
        )) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const allowedCategories = [
            "Wi-Fi",
            "Electrical",
            "Water",
            "Classroom",
            "Other"
        ];

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint category"
            });
        }

        const complaint = await Complaint.create({
            title,
            description,
            category,
            location,
            studentName
        });

        return res.status(201).json({
            success: true,
            message: "Complaint submitted successfully",
            data: complaint
        });

    } catch (error) {
        console.error("CREATE COMPLAINT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit complaint",
            error: error.message
        });
    }
};

// Get all complaints
const getComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.findAll();

        return res.status(200).json({
            success: true,
            count: complaints.length,
            data: complaints
        });

    } catch (error) {
        console.error("FETCH COMPLAINTS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch complaints"
        });
    }
};

// Update complaint status
const updateComplaintStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "In Progress",
            "Resolved"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint status"
            });
        }

        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint ID"
            });
        }

        const complaint = await Complaint.updateStatus(id, status);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Complaint status updated",
            data: complaint
        });

    } catch (error) {
        console.error("UPDATE COMPLAINT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update complaint"
        });
    }
};

module.exports = {
    createComplaint,
    getComplaints,
    updateComplaintStatus
};
