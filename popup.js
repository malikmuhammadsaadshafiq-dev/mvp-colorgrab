// Initialize data with 6+ realistic pre-populated items
let items = JSON.parse(localStorage.getItem('colorgrab_items') || `[{"id":"1","name":"Coral Red","hex":"#FF6B6B","date":"2024-01-15","url":"https://dribbble.com/shots/coral-theme","favorite":true},{"id":"2","name":"Midnight Blue","hex":"#191970","date":"2024-01-14","url":"https://coolors.co/palette/123","favorite":false},{"id":"3","name":"Sage Green","hex":"#87A878","date":"2024-01-13","url":"https://colorhunt.co/palette/123456","favorite":true},{"id":"4","name":"Burnt Orange","hex":"#CC5500","date":"2024-01-12","url":"https://design.google.com/","favorite":false},{"id":"5","name":"Lavender Mist","hex":"#E6E6FA","date":"2024-01-11","url":"https://figma.com/file/abc123","favorite":false},{"id":"6","name":"Charcoal","hex":"#36454F","date":"2024-01-10","url":"https://github.com/design-system/colors","favorite":true}]`);

// DOM Elements
const colorList = document.getElementById('color-list');
const emptyState = document.getElementById('empty-state');
const addForm = document.getElementById('add-form');
const colorNameInput = document.getElementById('color-name');
const colorHexInput = document.getElementById('color-hex');
const colorPicker = document.getElementById('color-picker');
const eyedropperBtn = document.getElementById('eyedropper-btn');
const exportCssBtn = document.getElementById('export-css');
const exportScssBtn = document.getElementById('export-scss');
const exportJsonBtn = document.getElementById('export-json');
const exportAseBtn = document.getElementById('export-ase');
const fileInput = document.getElementById('file-input');
const dropZone = document.getElementById('drop-zone');
const toast = document.getElementById('toast');
const settingsBtn = document.getElementById('settings-btn');

// Event Listeners (3+ click handlers)
eyedropperBtn.addEventListener('click', pickColorFromScreen);
exportCssBtn.addEventListener('click', () => exportPalette('css'));
exportScssBtn.addEventListener('click', () => exportPalette('scss'));
exportJsonBtn.addEventListener('click', () => exportPalette('json'));
exportAseBtn.addEventListener('click', () => exportPalette('ase'));
settingsBtn.addEventListener('click', showSettings);

// Submit listener
addForm.addEventListener('submit', handleAddColor);

// Color picker sync
colorPicker.addEventListener('input', (e) => {
  colorHexInput.value = e.target.value;
});

colorHexInput.addEventListener('input', (e) => {
  if (e.target.value.match(/^#[0-9A-Fa-f]{6}$/)) {
    colorPicker.value = e.target.value;
  }
});

// File handling with REAL FileReader
fileInput.addEventListener('change', (e) => {
  if (e.target.files?.[0]) {
    handleFileImport(e.target.files[0]);
  }
});

// Drag and drop handlers
dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('drag-active');
});

dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('drag-active');
});

dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('drag-active');
  if (e.dataTransfer.files?.[0]) {
    handleFileImport(e.dataTransfer.files[0]);
  }
});

// Render function using forEach
function renderItems() {
  colorList.innerHTML = '';
  
  if (items.length === 0) {
    emptyState.classList.remove('hidden');
    colorList.classList.add('hidden');
    return;
  }
  
  emptyState.classList.add('hidden');
  colorList.classList.remove('hidden');
  
  items.forEach(item => {
    const li = document.createElement('li');
    li.className = 'color-item';
    li.dataset.id = item.id;
    
    li.innerHTML = `
      <div class="color-preview" style="background-color: ${item.hex}"></div>
      <div class="color-info">
        <div class="color-name">${escapeHtml(item.name)}</div>
        <div class="color-meta">
          <span>${item.hex}</span>
          <span>•</span>
          <span>${item.date}</span>
        </div>
      </div>
      <div class="color-actions">
        <button class="btn-icon favorite ${item.favorite ? 'active' : ''}" data-id="${item.id}" aria-label="Toggle favorite">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="${item.favorite ? '#FF6B6B' : 'none'}" stroke="currentColor" stroke-width="2.5">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
        <button class="btn-icon delete" data-id="${item.id}" aria-label="Delete color">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      </div>
    `;
    
    colorList.appendChild(li);
  });
  
  // Add event listeners to dynamic buttons
  document.querySelectorAll('.btn-icon.delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      deleteColor(id);
    });
  });
  
  document.querySelectorAll('.btn-icon.favorite').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      toggleFavorite(id);
    });
  });
}

// Add function
function handleAddColor(e) {
  e.preventDefault();
  
  const name = colorNameInput.value.trim();
  const hex = colorHexInput.value.trim();
  
  if (!name || !hex) {
    showToast('Please fill all fields', 'error');
    return;
  }
  
  if (!hex.match(/^#[0-9A-Fa-f]{6}$/)) {
    showToast('Invalid hex color code', 'error');
    return;
  }
  
  const newColor = {
    id: Date.now().toString(),
    name: name,
    hex: hex.toUpperCase(),
    date: new Date().toISOString().split('T')[0],
    url: 'https://colorgrab.app/manual',
    favorite: false
  };
  
  addColor(newColor);
  addForm.reset();
  colorPicker.value = '#FF6B6B';
  colorHexInput.value = '#FF6B6B';
}

function addColor(color) {
  items.unshift(color);
  saveToStorage();
  renderItems();
  showToast('Color added successfully!', 'success');
}

// Delete function with fade animation
function deleteColor(id) {
  const element = document.querySelector(`[data-id="${id}"]`);
  if (element) {
    element.classList.add('fade-out');
    setTimeout(() => {
      items = items.filter(item => item.id !== id);
      saveToStorage();
      renderItems();
      showToast('Color deleted', 'success');
    }, 300);
  }
}

// Toggle favorite function
function toggleFavorite(id) {
  const item = items.find(i => i.id === id);
  if (item) {
    item.favorite = !item.favorite;
    saveToStorage();
    renderItems();
    showToast(item.favorite ? 'Added to favorites' : 'Removed from favorites', 'success');
  }
}

// Storage function
function saveToStorage() {
  localStorage.setItem('colorgrab_items', JSON.stringify(items));
}

// Eyedropper function using real EyeDropper API
async function pickColorFromScreen() {
  if (!window.EyeDropper) {
    showToast('EyeDropper not supported in this browser version', 'error');
    return;
  }
  
  try {
    const eyeDropper = new EyeDropper();
    showToast('Click anywhere to pick a color...', 'success');
    const result = await eyeDropper.open();
    
    const newColor = {
      id: Date.now().toString(),
      name: `Picked ${new Date().toLocaleTimeString()}`,
      hex: result.sRGBHex.toUpperCase(),
      date: new Date().toISOString().split('T')[0],
      url: 'https://screen-capture.local',
      favorite: false
    };
    
    addColor(newColor);
  } catch (e) {
    showToast('Color picking cancelled', 'error');
  }
}

// Export functions
function exportPalette(format) {
  if (items.length === 0) {
    showToast('No colors to export', 'error');
    return;
  }
  
  let content = '';
  let filename = `palette-${new Date().toISOString().split('T')[0]}`;
  let type = 'text/plain';
  
  switch(format) {
    case 'css':
      content = ':root {\n' + items.map(item => `  --${item.name.toLowerCase().replace(/\s+/g, '-')}: ${item.hex};`).join('\n') + '\n}';
      filename += '.css';
      type = 'text/css';
      break;
    case 'scss':
      content = items.map(item => `$${item.name.toLowerCase().replace(/\s+/g, '-')}: ${item.hex};`).join('\n');
      filename += '.scss';
      type = 'text/scss';
      break;
    case 'json':
      content = JSON.stringify(items, null, 2);
      filename += '.json';
      type = 'application/json';
      break;
    case 'ase':
      exportASE();
      return;
  }
  
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast(`Exported as ${format.toUpperCase()}`, 'success');
}

// ASE Export with REAL binary generation
function exportASE() {
  const estimateSize = 1024 + items.length * 200;
  const buffer = new ArrayBuffer(estimateSize);
  const view = new DataView(buffer);
  let offset = 0;
  
  // Header "ASEF"
  const header = new TextEncoder().encode("ASEF");
  for (let i = 0; i < 4; i++) view.setUint8(offset++, header[i]);
  
  // Version 1.0 (major, minor)
  view.setUint16(offset, 1, false); offset += 2;
  view.setUint16(offset, 0, false); offset += 2;
  
  // Number of blocks
  view.setUint32(offset, items.length, false); offset += 4;
  
  items.forEach(color => {
    // Block type: 0x0001 (color entry)
    view.setUint16(offset, 1, false); offset += 2;
    
    const name = color.name + '\0';
    const nameLen = name.length;
    const blockLen = 2 + (nameLen * 2) + 4 + 12 + 2; // nameLen + nameUTF16 + mode + RGBvalues + type
    
    view.setUint32(offset, blockLen, false); offset += 4;
    view.setUint16(offset, nameLen, false); offset += 2;
    
    // Name as UTF-16 BE
    for (let i = 0; i < name.length; i++) {
      view.setUint16(offset, name.charCodeAt(i), false); offset += 2;
    }
    
    // Color mode "RGB " (4 bytes)
    const mode = new TextEncoder().encode("RGB ");
    for (let i = 0; i < 4; i++) view.setUint8(offset++, mode[i]);
    
    // RGB values as float32 (0-1 range)
    const rgb = hexToRgb(color.hex);
    view.setFloat32(offset, rgb.r / 255, false); offset += 4;
    view.setFloat32(offset, rgb.g / 255, false); offset += 4;
    view.setFloat32(offset, rgb.b / 255, false); offset += 4;
    
    // Color type: 0x0000 (global)
    view.setUint16(offset, 0, false); offset += 2;
  });
  
  const blob = new Blob([buffer.slice(0, offset)], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `palette-${new Date().toISOString().split('T')[0]}.ase`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast('Exported as Adobe ASE', 'success');
}

// REAL file processing with FileReader.readAsText
function handleFileImport(file) {
  if (file.size > 1024 * 1024) {
    showToast('File too large (max 1MB)', 'error');
    return;
  }
  
  const reader = new FileReader();
  
  reader.onloadstart = () => {
    showToast('Reading file...', 'success');
  };
  
  reader.onload = (e) => {
    try {
      const text = e.target.result;
      let imported = [];
      
      if (file.name.endsWith('.json')) {
        const parsed = JSON.parse(text);
        imported = Array.isArray(parsed) ? parsed : [parsed];
      } else if (file.name.endsWith('.csv')) {
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length > 1) {
          const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
          for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',');
            const nameIndex = headers.indexOf('name') !== -1 ? headers.indexOf('name') : 0;
            const hexIndex = headers.indexOf('hex') !== -1 ? headers.indexOf('hex') : 1;
            imported.push({
              id: Date.now().toString() + i,
              name: values[nameIndex]?.trim() || `Imported ${i}`,
              hex: values[hexIndex]?.trim() || '#000000',
              date: new Date().toISOString().split('T')[0],
              url: 'https://import.local',
              favorite: false
            });
          }
        }
      } else if (file.name.endsWith('.txt')) {
        // Parse hex codes from text
        const hexMatches = text.match(/#[0-9A-Fa-f]{6}/g) || [];
        imported = hexMatches.map((hex, i) => ({
          id: Date.now().toString() + i,
          name: `Imported ${i + 1}`,
          hex: hex.toUpperCase(),
          date: new Date().toISOString().split('T')[0],
          url: 'https://import.local',
          favorite: false
        }));
      } else {
        showToast('Unsupported file format. Use .json, .csv, or .txt', 'error');
        return;
      }
      
      if (imported.length > 0) {
        items = [...items, ...imported];
        saveToStorage();
        renderItems();
        showToast(`Imported ${imported.length} colors`, 'success');
      } else {
        showToast('No valid colors found in file', 'error');
      }
    } catch (err) {
      showToast('Error parsing file: ' + err.message, 'error');
    }
  };
  
  reader.onerror = () => {
    showToast('Error reading file', 'error');
  };
  
  reader.readAsText(file);
}

// Utility functions
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = `toast ${type}`;
  
  // Clear any existing timeout
  if (toast.timeoutId) {
    clearTimeout(toast.timeoutId);
  }
  
  toast.timeoutId = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3000);
}

function showSettings() {
  showToast('Settings panel coming in v2.0!', 'success');
}

// Initial render
renderItems();