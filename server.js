const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();

const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'gforge-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

app.use('/uploads', express.static('uploads'));

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>GForge Cloud Image</title>
      <style>
        body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; background: #f0f2f5; margin: 0; }
        .card { background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); text-align: center; max-width: 400px; width: 100%; }
        input[type="file"] { margin: 20px 0; display: block; width: 100%; }
        button { background: #007bff; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; width: 100%; font-size: 16px; }
      </style>
    </head>
    <body>
      <div class="card">
        <h2>GForge Cloud Foto</h2>
        <form action="/upload" method="post" enctype="multipart/form-data">
          <input type="file" name="foto" accept="image/*" required />
          <button type="submit">Upload Sekarang</button>
        </form>
      </div>
    </body>
    </html>
  `);
});

app.post('/upload', upload.single('foto'), (req, res) => {
  if (!req.file) return res.status(400).send('Pilih foto terlebih dahulu.');

  const host = req.get('host');
  const protocol = req.protocol;
  
  const directLink = `${protocol}://${host}/uploads/${req.file.filename}`;

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Upload Sukses - GForge</title>
      <style>
        body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; background: #f0f2f5; margin: 0; }
        .card { background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); text-align: center; max-width: 400px; width: 100%; }
        input[type="text"] { width: 100%; padding: 10px; margin: 15px 0; border: 1px solid #ccc; border-radius: 5px; box-sizing: border-box; text-align: center; }
        a { color: #007bff; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="card">
        <h3 style="color: #28a745;">Sukses Terupload!</h3>
        <p>URL Domain GForge Kamu:</p>
        <input type="text" value="${directLink}" readonly onclick="this.select();" />
        <br/>
        <a href="/">← Upload Foto Lain</a>
      </div>
    </body>
    </html>
  `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
