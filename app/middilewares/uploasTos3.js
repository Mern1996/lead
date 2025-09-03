// const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
// const dotenv = require('dotenv');

// // Load environment variables
// dotenv.config();

// // Configure the S3 client
// const s3 = new S3Client({
//     region: process.env.AWS_REGION,
//     credentials: {
//         accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//         secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//     },
// });

// // Function to upload an image to S3
// const uploadToS3 = async (name, fileContent) => {
//     const params = {
//         Bucket: process.env.AWS_BUCKET_NAME,
//         Key: name,
//         Body: fileContent,
//         ACL: 'public-read', // Set the file to be publicly readable
//     };

//     const command = new PutObjectCommand(params);
//     try {
//         await s3.send(command);
//     } catch (error) {
//         console.error('Error uploading to S3:', error);
//         throw new Error('Failed to upload image to S3'); // Rethrow with a more user-friendly message
//     }

//     // Construct the file URL
//     const location = `https://${params.Bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${name}`;
//     return location; // URL of the uploaded file
// };

// // Convert Base64 string to binary and upload to S3
// const uploadBase64Image = async (base64String, filename) => {
//     // Ensure base64String does not contain the data URL prefix
//     if (base64String.startsWith('data:')) {
//         base64String = base64String.split(',')[1]; // Strip out the data URL part
//     }

//     // Convert the Base64 string to a binary buffer
//     const imageBuffer = Buffer.from(base64String, "base64");

//     try {
//         // Upload the image buffer to S3 (assuming uploadToS3 is your upload function)
//         const imageUrl = await uploadToS3(filename, imageBuffer);

//         return imageUrl; // Return the URL of the uploaded image
//     } catch (error) {
//         throw new Error('Error uploading image to S3: ' + error.message);
//     }
// };

// module.exports = {
//     uploadToS3,
//     uploadBase64Image
// };

const dotenv = require('dotenv');
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const path = require('path');

const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});

// Function to generate a signed URL
// Function to generate signed URL for PUT (upload)
const generatePutSignedUrl = async (bucketName, objectKey) => {
    const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: objectKey,
    });

    try {
        const signedUrl = await getSignedUrl(s3, command, { expiresIn: 604800 });  // 1 week
        console.log('Signed PUT URL:', signedUrl);
        return signedUrl;
    } catch (error) {
        console.error('Error generating PUT signed URL:', error.message);
        throw new Error('Failed to generate PUT signed URL');
    }
};

// Function to generate signed URL for GET (retrieve)
const generateGetSignedUrl = async (bucketName, objectKey) => {
    const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: objectKey,
    });

    try {
        const signedUrl = await getSignedUrl(s3, command, { expiresIn: 604800 }); // 15 minutes
        console.log('Signed GET URL:', signedUrl);
        return signedUrl;
    } catch (error) {
        console.error('Error generating GET signed URL:', error.message);
        throw new Error('Failed to generate GET signed URL');
    }
};


// Upload to S3
const uploadToS3 = async (file) => {
    if (!file || !file.buffer) {
        throw new Error("File buffer is missing or invalid.");
    }

    const objectKey = `profile_pic/${file.originalname}`; // Adjust as needed

    const uploadParams = {
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: objectKey,
        Body: file.buffer,
        ContentType: file.mimetype,
    };

    try {
        // Upload the file to S3
        const uploadResponse = await s3.send(new PutObjectCommand(uploadParams));
        console.log("Upload successful:", uploadResponse);

        // Generate signed GET URL for the uploaded file
        const signedUrl = await generateGetSignedUrl(process.env.AWS_BUCKET_NAME, objectKey);
        return signedUrl; // Return the signed URL
    } catch (error) {
        console.error("Error uploading to S3:", error.message);
        throw new Error("Failed to upload file to S3");
    }
};

// Upload Image File
const uploadImageFile = async (file, filename) => {
    try {
        console.log("Filename:", filename);
        console.log("File:", file);

        // Validate filename
        if (typeof filename !== "string" || !filename.trim()) {
            throw new Error("Invalid filename. It must be a non-empty string.");
        }

        // Validate file object
        if (!file || !file.buffer || !file.originalname) {
            throw new Error("Invalid file object. Ensure the file is properly uploaded.");
        }

        // Validate file type
        const validExtensions = [".jpeg", ".jpg", ".png"]; // Allowed extensions
        const fileExtension = path.extname(file.originalname).toLowerCase();

        if (!validExtensions.includes(fileExtension)) {
            throw new Error(`Invalid file type. Allowed types are: ${validExtensions.join(", ")}`);
        }

        // Sanitize filename (Replace spaces with underscores)
        const sanitizedFileName = filename.trim().replace(/\s+/g, "_");

        // Upload file to S3
        const imageUrl = await uploadToS3(file);

        return imageUrl; // Return the signed URL of the uploaded file
    } catch (error) {
        console.error("Error uploading image file:", error.message);
        throw error;
    }
};

module.exports = {
    uploadToS3,
    uploadImageFile,

};
