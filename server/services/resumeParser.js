const fs = require('fs');
const path = require('path');

// Parse PDF resume
const parsePDF = async (filePath) => {
  try {
    const pdfParse = require('pdf-parse');
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    console.error('PDF parsing error:', error.message);
    throw new Error('Failed to parse PDF file. Please ensure it is a valid PDF.');
  }
};

// Parse DOCX resume
const parseDOCX = async (filePath) => {
  try {
    const mammoth = require('mammoth');
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  } catch (error) {
    console.error('DOCX parsing error:', error.message);
    throw new Error('Failed to parse DOCX file. Please ensure it is a valid Word document.');
  }
};

// Parse resume based on file type
const parseResume = async (filePath, mimetype) => {
  const ext = path.extname(filePath).toLowerCase();

  if (mimetype === 'application/pdf' || ext === '.pdf') {
    return await parsePDF(filePath);
  } else if (
    mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimetype === 'application/msword' ||
    ext === '.docx' ||
    ext === '.doc'
  ) {
    return await parseDOCX(filePath);
  } else {
    throw new Error('Unsupported file format. Please upload a PDF or DOCX file.');
  }
};

// Clean extracted text
const cleanResumeText = (text) => {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .substring(0, 10000); // Limit to 10k chars for AI analysis
};

// Delete uploaded file after processing
const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('File deletion error:', error.message);
  }
};

module.exports = { parseResume, cleanResumeText, deleteFile };
