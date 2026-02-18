const API = "http://localhost:1337/api/photos";
const token = localStorage.getItem("token");

if (!token) location.href = "login.html";

function logout() {
  localStorage.removeItem("token");
  location.href = "login.html";
}

const gallery = document.getElementById("gallery");

function loadPhotos() {
  fetch(API + "?populate=image", {
    headers: { Authorization: `Bearer ${token}` }
  })
  .then(res => res.json())
  .then(res => {
    gallery.innerHTML = "";

    res.data.forEach(p => {
      const a = p.attributes;
      const img = a.image?.data?.attributes?.url;

      gallery.innerHTML += `
        <div class="bg-white p-2 rounded shadow">
          ${img ? `<img src="http://localhost:1337${img}" class="rounded mb-2">` : ""}
          <h3 class="font-semibold">${a.title}</h3>
          <p class="text-sm">${a.description}</p>
          <span class="text-xs bg-gray-200 px-2 rounded">${a.category}</span>

          <div class="flex gap-2 mt-2">
            <button onclick="editPhoto(${p.id})"
              class="text-xs bg-yellow-400 px-2 rounded">Edit</button>
            <button onclick="deletePhoto(${p.id})"
              class="text-xs bg-red-500 text-white px-2 rounded">Delete</button>
          </div>
        </div>
      `;
    });
  });
}

loadPhotos();

/* CREATE + UPDATE */
photoForm.addEventListener("submit", async e => {
  e.preventDefault();

  let imageId = null;
  const file = image.files[0];

  if (file) {
    const fd = new FormData();
    fd.append("files", file);

    const up = await fetch("http://localhost:1337/api/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: fd
    });

    imageId = (await up.json())[0].id;
  }

  const body = {
    data: {
      title: title.value,
      description: description.value,
      category: category.value,
      isPublished: isPublished.checked,
      ...(imageId && { image: imageId })
    }
  };

  await fetch(photoId.value ? `${API}/${photoId.value}` : API, {
    method: photoId.value ? "PUT" : "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  photoForm.reset();
  photoId.value = "";
  loadPhotos();
});

/* EDIT */
function editPhoto(id) {
  fetch(`${API}/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  .then(res => res.json())
  .then(res => {
    const a = res.data.attributes;
    photoId.value = id;
    title.value = a.title;
    description.value = a.description;
    category.value = a.category;
    isPublished.checked = a.isPublished;
  });
}

/* DELETE */
function deletePhoto(id) {
  if (!confirm("Delete photo?")) return;

  fetch(`${API}/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  }).then(loadPhotos);
}
