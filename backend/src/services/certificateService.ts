import PDFDocument from 'pdfkit';
import crypto from 'crypto';
import Certificate from '../models/Certificate';
import Result from '../models/Result';
import { addCertificateToBlockchain } from './blockchainService';

const generateVerificationCode = (): string => {
  return crypto.randomBytes(8).toString('hex').toUpperCase();
};

export const createCertificate = async (resultId: string): Promise<any> => {
  try {
    const result = await Result.findById(resultId);
    
    if (!result) {
      throw new Error('Result not found');
    }

    if (result.score < 40) {
      throw new Error('Minimum passing score is 40%');
    }

    const existingCertificate = await Certificate.findOne({ resultId });
    if (existingCertificate) {
      return existingCertificate;
    }

    const verificationCode = generateVerificationCode();
    const issueDate = new Date();
    const validityYears = parseInt(process.env.CERTIFICATE_VALIDITY_YEARS || '5');
    const expiryDate = new Date(issueDate);
    expiryDate.setFullYear(expiryDate.getFullYear() + validityYears);

    const certificateData = {
      resultId: result._id,
      userId: result.userId,
      userName: result.userName,
      examTitle: result.examTitle,
      score: result.score,
      verificationCode,
      issueDate,
      expiryDate
    };

    const blockchainHash = addCertificateToBlockchain(certificateData);

    const certificate = await Certificate.create({
      ...certificateData,
      blockchainHash
    });

    return certificate;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to create certificate');
  }
};

export const generateCertificatePDF = async (certificateId: string): Promise<Buffer> => {
  return new Promise(async (resolve, reject) => {
    try {
      const certificate = await Certificate.findById(certificateId);
      
      if (!certificate) {
        throw new Error('Certificate not found');
      }

      const doc = new PDFDocument({ 
        size: 'A4', 
        layout: 'landscape',
        margins: { top: 50, bottom: 50, left: 50, right: 50 }
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.rect(0, 0, doc.page.width, doc.page.height).fill('#f8fafc');

      doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60)
         .lineWidth(8)
         .strokeColor('#1e40af')
         .stroke();

      doc.rect(40, 40, doc.page.width - 80, doc.page.height - 80)
         .lineWidth(2)
         .strokeColor('#3b82f6')
         .stroke();

      doc.fontSize(48)
         .fillColor('#1e293b')
         .font('Helvetica-Bold')
         .text('CERTIFICATE', 0, 100, { align: 'center' });

      doc.fontSize(16)
         .fillColor('#64748b')
         .font('Helvetica')
         .text('OF ACHIEVEMENT', 0, 160, { align: 'center' });

      doc.fontSize(14)
         .fillColor('#475569')
         .text('This is to certify that', 0, 220, { align: 'center' });

      doc.fontSize(32)
         .fillColor('#0f172a')
         .font('Helvetica-Bold')
         .text(certificate.userName, 0, 260, { align: 'center' });

      doc.fontSize(14)
         .fillColor('#475569')
         .font('Helvetica')
         .text('has successfully completed the examination', 0, 320, { align: 'center' });

      doc.fontSize(24)
         .fillColor('#1e40af')
         .font('Helvetica-Bold')
         .text(certificate.examTitle, 0, 360, { align: 'center' });

      doc.fontSize(16)
         .fillColor('#475569')
         .font('Helvetica')
         .text(`with a score of ${certificate.score}%`, 0, 410, { align: 'center' });

      const leftX = 100;
      const rightX = doc.page.width - 250;
      const bottomY = doc.page.height - 120;

      doc.fontSize(10)
         .fillColor('#64748b')
         .text(`Issue Date: ${certificate.issueDate.toLocaleDateString()}`, leftX, bottomY);
      
      doc.text(`Valid Until: ${certificate.expiryDate.toLocaleDateString()}`, leftX, bottomY + 20);

      doc.fontSize(10)
         .fillColor('#64748b')
         .text(`Verification Code:`, rightX, bottomY);
      
      doc.fontSize(12)
         .fillColor('#1e40af')
         .font('Helvetica-Bold')
         .text(certificate.verificationCode, rightX, bottomY + 15);

      doc.fontSize(8)
         .fillColor('#94a3b8')
         .font('Helvetica')
         .text(`Blockchain Hash: ${certificate.blockchainHash.substring(0, 32)}...`, 0, doc.page.height - 40, { 
           align: 'center' 
         });

      doc.fontSize(10)
         .fillColor('#0f172a')
         .font('Helvetica-Bold')
         .text(process.env.CERTIFICATE_ISSUER || 'SecureChain Examination System', 0, doc.page.height - 70, { 
           align: 'center' 
         });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

export const verifyCertificate = async (verificationCode: string): Promise<any> => {
  try {
    const certificate = await Certificate.findOne({ 
      verificationCode: verificationCode.toUpperCase() 
    });

    if (!certificate) {
      return {
        valid: false,
        message: 'Certificate not found'
      };
    }

    const isExpired = new Date() > certificate.expiryDate;

    return {
      valid: !isExpired,
      message: isExpired ? 'Certificate has expired' : 'Certificate is valid',
      certificate: {
        userName: certificate.userName,
        examTitle: certificate.examTitle,
        score: certificate.score,
        issueDate: certificate.issueDate,
        expiryDate: certificate.expiryDate,
        blockchainHash: certificate.blockchainHash
      }
    };
  } catch (error: any) {
    throw new Error(error.message || 'Failed to verify certificate');
  }
};