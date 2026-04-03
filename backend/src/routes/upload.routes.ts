import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { authenticateToken } from '../middlewares/auth.middleware';
import { AppError } from '../utils/errors';
import fs from 'fs';

export const uploadRouter = Router();

// Ensure upload directory exists
const uploadDir = 'public/uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Apenas imagens são permitidas (jpeg, jpg, png, webp, gif)'));
  }
});

uploadRouter.post('/', authenticateToken, (req, res, next) => {
  // Check if user is admin (optional but recommended)
  if ((req as any).user.role !== 'admin') {
    return next(new AppError('Acesso negado', 'FORBIDDEN', 403));
  }
  
  upload.single('image')(req, res, (err) => {
    if (err) {
      return next(new AppError(err.message, 'BAD_REQUEST', 400));
    }
    
    if (!req.file) {
      return next(new AppError('Nenhum arquivo enviado', 'BAD_REQUEST', 400));
    }
    
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    
    res.status(200).json({
      data: { url: fileUrl },
      error: null
    });
  });
});
