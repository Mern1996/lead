const axios = require("axios");
const FormData = require("form-data");  
const fs = require("fs");
const crypto = require("crypto");
const { error } = require("console");
require("dotenv").config();

const sendEmail = async (
  recipient,
  recipientName,
  subject,
  htmlBody,
  attachmentPath
) => {
  // Basic validation for required parameters
  if (!recipient || !recipientName || !subject || !htmlBody) {
    throw new Error(
      "All parameters (recipient, recipientName, subject, htmlBody) are required."
    );
  }

  const url = process.env.EMAIL_API_URL;
  if (!url) {
    throw new Error("EMAIL_API_URL is not defined in environment variables.");
  }

  const emailHash = crypto
    .createHash("sha256")
    .update(`${subject}||${recipient}||${recipientName}||${htmlBody}`)
    .digest("hex");

  // Create a form data object
  const formData = new FormData();
  formData.append("email_hash", emailHash);
  formData.append("subject", subject);
  formData.append("recipient", recipient);
  formData.append("recipient_name", recipientName);
  formData.append("htmlbody", htmlBody);

  // Attach the certificate if provided
  try { 
    // Send email with attachment using multipart/form-data
    const response = await axios.post(url, formData, {
      headers: {
        ...formData.getHeaders(), // Automatically set headers for form-data
        Authorization: process.env.EMAIL_API_AUTH,
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
    console.log("Email sent with attachment:", response.data);
    return response.data;
  } catch (error) {
    console.log("Error sending email with attachment:", error.message);
    throw error;
  }
};

module.exports = sendEmail;

 