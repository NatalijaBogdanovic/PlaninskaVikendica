import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
// __dirname sada pokazuje na 'backend/src'
const __dirname = path.dirname(path.dirname(__filename)); 

// --- Pomocna funkcija za filter fajlova (JPG/PNG) ---
const imageFileFilter = (req: any, file: any, cb: any) => {
    const allowedTypes = /jpeg|jpg|png/;
    const mimetype = allowedTypes.test(file.mimetype);
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
        return cb(null, true);
    }
    const error = new Error('Dozvoljeni su samo JPG/PNG fajlovi!');
    cb(error);
};

// --- 1. Konfiguracija za PROFILNE SLIKE ---
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, 'uploads', 'profile_images');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now();
    // Korisnicko ime je u telu zahteva
    const username = req.body.korisnicko_ime || 'nepoznato';
    cb(null, `${username}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

export const uploadProfile = multer({
    storage: profileStorage,
    fileFilter: imageFileFilter,
    limits: { fileSize: 1024 * 1024 * 5 } // 5MB limit
 });


// --- 2. Konfiguracija za SLIKE VIKENDICA ---
const cottageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Cuvamo ih u 'backend/src/uploads/cottage_images'
    const uploadPath = path.join(__dirname, 'uploads', 'cottage_images');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Ime fajla: <naziv_vikendice>-<timestamp>.<ext>
    // Naziv vikendice je u telu (req.body)
    const uniqueSuffix = Date.now();
    // Sanitizujemo naziv vikendice (npr. "Zlatni Bor" -> "ZlatniBor")
    const cottageName = (req.body.naziv || 'vikendica').replace(/\s+/g, '');
    cb(null, `${cottageName}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

export const uploadCottage = multer({
    storage: cottageStorage,
    fileFilter: imageFileFilter,
    limits: { fileSize: 1024 * 1024 * 10 } // 10MB limit za slike vikendica
});
