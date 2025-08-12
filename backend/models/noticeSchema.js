const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    details: {
        type: String,
        required: true
    },
    noticeDate: {   // renamed for clarity
        type: Date,
        required: true
    },
    school: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'admin',
        required: true
    }
}, { timestamps: true });

// Optional index for performance
noticeSchema.index({ school: 1 });

module.exports = mongoose.model("notice", noticeSchema);
