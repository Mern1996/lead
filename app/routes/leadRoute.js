const Router = require("express").Router();
const leadController = require("../controller/leadController");

Router.post("/lead", leadController.createLead);
Router.get("/leads", leadController.getAllLeads);

module.exports = Router;