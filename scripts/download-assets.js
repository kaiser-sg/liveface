import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const LIBS_DIR = path.join(PUBLIC_DIR, 'assets', 'libs');
const MODELS_DIR = path.join(PUBLIC_DIR, 'assets', 'models');

[LIBS_DIR, MODELS_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
});

const downloadFile = (url, dest) => {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const request = (uri) => {
      https.get(uri, (response) => {
        if ([301, 302, 307, 308].includes(response.statusCode)) {
          const nextUrl = new URL(response.headers.location, uri).href;
          return request(nextUrl);
        }
        if (response.statusCode !== 200) {
          return reject(new Error(`Failed ${uri}: Status ${response.statusCode}`));
        }
        response.pipe(file);
        file.on('finish', () => {
          file.close(() => {
            console.log(`Successfully Downloaded: ${path.basename(dest)}`);
            resolve();
          });
        });
      }).on('error', (err) => {
        fs.unlink(dest, () => {});
        reject(err);
      });
    };
    request(url);
  });
};

// 使用 MediaPipe 官方 GStatic 稳定地址，避免 jsDelivr 的路径问题
const MP_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619';
// 官方 GStatic 备用基础路径
const GSTATIC_BASE = 'https://www.gstatic.com/mediapipe/solutions/face_mesh';

const files = [
  { url: 'https://cdn.tailwindcss.com', dest: path.join(LIBS_DIR, 'tailwindcss.js') },
  { url: 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js', dest: path.join(LIBS_DIR, 'camera_utils.js') },
  { url: 'https://cdn.jsdelivr.net/npm/@mediapipe/control_utils/control_utils.js', dest: path.join(LIBS_DIR, 'control_utils.js') },
  { url: 'https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js', dest: path.join(LIBS_DIR, 'drawing_utils.js') },
  { url: 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js', dest: path.join(LIBS_DIR, 'face_mesh.js') },
  
  // 模型文件：使用备用的官方文档地址
  { 
    url: 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh_solution_packed_assets_loader.js', 
    dest: path.join(MODELS_DIR, 'face_mesh_solution_packed_assets_loader.js') 
  },
  { 
    // 关键修复：切换到这个确切的 jsdelivr 完整包路径，它包含所有的 .wasm 文件
    url: 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/face_mesh_solution_simd.wasm', 
    dest: path.join(MODELS_DIR, 'face_mesh_solution_simd.wasm') 
  },
  { 
    url: 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.binarypb', 
    dest: path.join(MODELS_DIR, 'face_mesh.binarypb') 
  }
];

async function run() {
  console.log('Starting download for offline use...');
  for (const f of files) {
    try {
      await downloadFile(f.url, f.dest);
    } catch (e) {
      console.error(e.message);
    }
  }
  console.log('\nSetup Complete. Assets are stored in /public/assets/');
}

run();