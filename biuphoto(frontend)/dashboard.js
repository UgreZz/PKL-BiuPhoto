const token = localStorage.getItem("token");
let editDocumentId = null;

// Show/hide loading
function showLoading(show) {
  document.getElementById('loading').classList.toggle('hidden', !show);
}

// Show/hide empty state
function showEmptyState(show) {
  document.getElementById('emptyState').classList.toggle('hidden', !show);
  document.getElementById('photosGrid').classList.toggle('hidden', show);
}

// Load data with images
async function loadData() {
  showLoading(true);
  try {
    // Use populate=* to get image data
    const res = await fetch("http://localhost:1337/api/photos?populate=*", {
      headers: { 
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const json = await res.json();
    console.log("API Response with images:", json);
    
    const photosGrid = document.getElementById("photosGrid");
    photosGrid.innerHTML = "";

    if (json.data && json.data.length > 0) {
      showEmptyState(false);
      
      json.data.forEach((item) => {
        // Get image URL from Strapi response
        let imageUrl = null;
        let imageAlt = item.title || "Photo";
        
        // Check different possible structures for image
        if (item.image) {
          // Case 1: image is directly in item
          if (item.image.url) {
            imageUrl = `http://localhost:1337${item.image.url}`;
          } else if (item.image.data?.attributes?.url) {
            imageUrl = `http://localhost:1337${item.image.data.attributes.url}`;
          }
        } else if (item.attributes?.image?.data?.attributes?.url) {
          // Case 2: image in attributes
          imageUrl = `http://localhost:1337${item.attributes.image.data.attributes.url}`;
        }
        
        const photoCard = document.createElement("div");
        photoCard.className = "bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow";
        
        photoCard.innerHTML = `
          <div class="relative h-48 bg-gray-100">
            ${imageUrl ? `
              <img src="${imageUrl}" 
                   alt="${imageAlt}" 
                   class="w-full h-full object-cover cursor-pointer"
                   onclick="viewImage('${imageUrl}', '${item.title || 'Photo'}')">
            ` : `
              <div class="w-full h-full flex items-center justify-center bg-gray-200">
                <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
              </div>
            `}
            <div class="absolute top-2 right-2">
              <span class="px-2 py-1 text-xs rounded-full ${item.isPublished ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">
                ${item.isPublished ? 'Published' : 'Draft'}
              </span>
            </div>
          </div>
          
          <div class="p-4">
            <div class="flex justify-between items-start mb-2">
              <h3 class="font-semibold text-lg text-gray-800 truncate">${item.title || 'Untitled'}</h3>
              <span class="text-xs text-gray-500">ID: ${item.id}</span>
            </div>
            
            <p class="text-gray-600 text-sm mb-3 line-clamp-2">${item.description || 'No description'}</p>
            
            <div class="flex flex-wrap items-center justify-between">
              <span class="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full mb-2">
                ${item.category || 'Uncategorized'}
              </span>
              
              <div class="flex space-x-2">
                <button onclick="openEditModal('${item.documentId}', '${escapeString(item.title)}', '${escapeString(item.description)}', '${escapeString(item.category)}')"
                  class="px-3 py-1 bg-yellow-400 hover:bg-yellow-500 text-white text-xs rounded transition-colors">
                  Edit
                </button>
                <button onclick="deletePhoto('${item.documentId}')"
                  class="px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded transition-colors">
                  Delete
                </button>
              </div>
            </div>
            
            ${imageUrl ? `
              <div class="mt-3 pt-3 border-t border-gray-100">
                <button onclick="viewImage('${imageUrl}', '${item.title || 'Photo'}')"
                  class="text-xs text-blue-500 hover:text-blue-700 flex items-center">
                  <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                  </svg>
                  View Full Image
                </button>
              </div>
            ` : ''}
          </div>
        `;
        
        photosGrid.appendChild(photoCard);
      });
    } else {
      showEmptyState(true);
    }
  } catch (error) {
    console.error("Error loading data:", error);
    showEmptyState(true);
    alert("Failed to load photos. Please check console for details.");
  } finally {
    showLoading(false);
  }
}

// Helper to escape strings for HTML
function escapeString(str) {
  if (!str) return '';
  return str.replace(/'/g, "\\'").replace(/"/g, '\\"');
}

// View image in full screen
function viewImage(imageUrl, title) {
  // Create modal for image viewing
  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4';
  modal.innerHTML = `
    <div class="relative max-w-4xl max-h-[90vh]">
      <button onclick="this.parentElement.parentElement.remove()" 
        class="absolute -top-10 right-0 text-white hover:text-gray-300 text-2xl">
        ✕
      </button>
      <div class="bg-black rounded-lg overflow-hidden">
        <img src="${imageUrl}" 
             alt="${title}" 
             class="max-w-full max-h-[80vh] object-contain">
      </div>
      <div class="mt-2 text-white text-center">
        <p class="text-sm">${title}</p>
        <button onclick="navigator.clipboard.writeText('${imageUrl}')" 
          class="mt-2 text-xs text-gray-300 hover:text-white">
          Copy Image URL
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  
  // Close on ESC
  modal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') modal.remove();
  });
  
  // Close on click outside
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
  
  // Focus modal
  modal.focus();
  modal.setAttribute('tabindex', '0');
}

// Open modal for create
function openCreateModal() {
  editDocumentId = null;
  document.getElementById("modalTitle").innerText = "Add Photo";
  document.getElementById("titleInput").value = "";
  document.getElementById("descInput").value = "";
  document.getElementById("catInput").value = "";
  document.getElementById("imagePlaceholder").classList.remove("hidden");
  document.getElementById("imagePreview").classList.add("hidden");
  document.getElementById("imageInput").value = "";
  document.getElementById("modal").classList.remove("hidden");
}

// Open modal for edit
function openEditModal(documentId, title, desc, cat) {
  editDocumentId = documentId;
  document.getElementById("modalTitle").innerText = "Edit Photo";
  document.getElementById("titleInput").value = title || "";
  document.getElementById("descInput").value = desc || "";
  document.getElementById("catInput").value = cat || "";
  document.getElementById("imagePlaceholder").classList.remove("hidden");
  document.getElementById("imagePreview").classList.add("hidden");
  document.getElementById("imageInput").value = "";
  document.getElementById("modal").classList.remove("hidden");
}

// Preview selected image
function previewSelectedImage() {
  const fileInput = document.getElementById('imageInput');
  const placeholder = document.getElementById('imagePlaceholder');
  const preview = document.getElementById('imagePreview');
  const image = document.getElementById('selectedImage');
  
  if (fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
      image.src = e.target.result;
      placeholder.classList.add('hidden');
      preview.classList.remove('hidden');
    }
    
    reader.readAsDataURL(fileInput.files[0]);
  }
}

// Remove selected image
function removeImage() {
  document.getElementById('imageInput').value = '';
  document.getElementById('imagePlaceholder').classList.remove('hidden');
  document.getElementById('imagePreview').classList.add('hidden');
}

// Close modal
function closeModal() {
  document.getElementById("modal").classList.add("hidden");
  editDocumentId = null;
}

// Save photo (Create or Update)
async function savePhoto() {
  const title = document.getElementById("titleInput").value.trim();
  const desc = document.getElementById("descInput").value.trim();
  const cat = document.getElementById("catInput").value.trim();
  const imageFile = document.getElementById("imageInput").files[0];
  
  // Validation
  if (!title) {
    alert("Title is required!");
    return;
  }
  if (!cat) {
    alert("Category is required!");
    return;
  }
  if (!imageFile && !editDocumentId) {
    alert("Image is required for new photos!");
    return;
  }
  
  // Show loading on save button
  const saveBtn = document.getElementById("saveBtn");
  const saveBtnText = document.getElementById("saveBtnText");
  const saveLoading = document.getElementById("saveLoading");
  
  saveBtn.disabled = true;
  saveBtnText.textContent = editDocumentId ? "Updating..." : "Saving...";
  saveLoading.classList.remove("hidden");
  
  try {
    let imageId = null;
    
    // Upload image if exists
    if (imageFile) {
      console.log("Uploading image...");
      const formData = new FormData();
      formData.append('files', imageFile);
      
      const uploadRes = await fetch("http://localhost:1337/api/photos", {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });
      
      if (!uploadRes.ok) {
        throw new Error(`Image upload failed: ${uploadRes.status}`);
      }
      
      const uploadJson = await uploadRes.json();
      console.log("Upload response:", uploadJson);
      imageId = uploadJson[0]?.id;
    }
    
    // Prepare photo data
    const photoData = {
      data: {
        title,
        description: desc,
        category: cat,
        isPublished: true
      }
    };
    
    // Add image relation if image was uploaded
    if (imageId) {
      photoData.data.image = imageId;
    }
    
    console.log("Sending data:", photoData);
    
    let response;
    if (editDocumentId) {
      // UPDATE - using documentId
      response = await fetch(`http://localhost:1337/api/photos/${editDocumentId}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(photoData)
      });
    } else {
      // CREATE - new photo
      response = await fetch("http://localhost:1337/api/photos", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(photoData)
      });
    }
    
    const responseData = await response.json();
    console.log("Save response:", responseData);
    
    if (!response.ok) {
      throw new Error(`Save failed: ${response.status} - ${JSON.stringify(responseData)}`);
    }
    
    // Success
    alert(editDocumentId ? "Photo updated successfully!" : "Photo added successfully!");
    closeModal();
    loadData();
    
  } catch (error) {
    console.error("Error saving photo:", error);
    alert(`Failed to save: ${error.message}`);
  } finally {
    // Reset save button
    saveBtn.disabled = false;
    saveBtnText.textContent = "Save";
    saveLoading.classList.add("hidden");
  }
}

// Delete photo
async function deletePhoto(documentId) {
  if (!confirm("Are you sure you want to delete this photo? This action cannot be undone.")) {
    return;
  }
  
  try {
    const response = await fetch(`http://localhost:1337/api/photos/${documentId}`, {
      method: "DELETE",
      headers: { 
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });
    
    if (!response.ok) {
      throw new Error(`Delete failed: ${response.status}`);
    }
    
    alert("Photo deleted successfully!");
    loadData();
    
  } catch (error) {
    console.error("Error deleting photo:", error);
    alert("Failed to delete photo. Please try again.");
  }
}

async function uploadImage(file) {
  const formData = new FormData();
  formData.append("files", file);

  const res = await fetch("http://localhost:1337/api/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: formData
  });

  if (!res.ok) {
    throw new Error("Upload image failed");
  }

  const json = await res.json();
  return json[0].id; // ← ID MEDIA
}


async function updatePhoto(documentId, data) {
  // fallback untuk Strapi v4
  let url = `http://localhost:1337/api/photos/${documentId}`;

  await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ data })
  });
}



function logout() {
  localStorage.removeItem("token");
  window.location.href = "login.html";
}

// Initialize
if (!token) {
  window.location.href = "login.html";
} else {
  loadData();
}

// Close modals on ESC key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
  }
});

// Close modal when clicking outside
document.getElementById('modal')?.addEventListener('click', function(e) {
  if (e.target === this) {
    closeModal();
  }
});