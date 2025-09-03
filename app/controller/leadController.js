const leadModel = require("../models/leadModel");

exports.createLead = async (req, res) => {
    try {
        const { name, email, phone, source, message } = req.body;
        if (!name || !email ||!phone || !source  ) {
            return res.status(400).json({
                 successs:false,
                message:"All fields are required"
            })
        };

        const exrtistLead = await leadModel.findOne({ email: email });
        if (exrtistLead) {
            return res.status(400).json({
                 successs:false,
                message:"Lead already exists"
            })
        };

        const newLead = new leadModel({
            name,
            email,
            phone,
            source,
            message
        });
        await newLead.save();
        return res.status(201).json({
             successs:true,
            message:"Lead created successfully",
            newLead
        })
        
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error"
        })
    }
};

exports.getAllLeads = async (req, res) => {
    try {
        const leads = await leadModel.find().sort({ createdAt: -1 });
        if (leads.length === 0) {
            return res.status(404).json({
                 successs:false,
                message:"No leads found"
            })
            
        }
        return res.status(200).json({
             successs:true,
            message:"Leads fetched successfully",
            leads
        })
        
    } catch (error) {
         return res.status(500).json({
            message:"Internal server error"
        })
    }
}