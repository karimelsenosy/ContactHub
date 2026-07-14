var contactImageInput = document.getElementById("contactImage");
var contactPreview = document.getElementById("contactPreview");
var userLogo = document.getElementById("userLogo");
var contactNameInput = document.getElementById("contactName");
var contactPhoneInput = document.getElementById("contactPhone");
var contactEmailInput = document.getElementById("contactEmail");
var contactAddressInput = document.getElementById("contactAddress");
var searchInput = document.getElementById("searchInput");
var contactGroupSelect = document.getElementById("contactGroup");
var contactNotesInput = document.getElementById("contactNotes");
var favoriteContact = document.getElementById("favoriteContact");
var emergencyContact = document.getElementById("emergencyContact");
var isUpdateMode = false;

var contacts = [];

var contactRegex = {
  contactNameRegex: /^[A-Za-z\s]{2,}$/,
  contactPhoneRegex: /^01[0125][0-9]{8}$/,
  contactEmailRegex: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  contactAddressRegex: /^[a-zA-Z0-9\s,.-]{5,}$/,
};

if (localStorage.getItem("contacts") !== null) {
  contacts = JSON.parse(localStorage.getItem("contacts"));
}
displayContacts();
renderFavoriteAndEmergencyList();

function isPhoneExist(phone) {
  for (var i = 0; i < contacts.length; i++) {
    if ((contacts[i].phone || "").toLowerCase() === phone.toLowerCase()) {
      return true;
    }
  }
  return false;
}

function closeModal() {
  var modalElement = document.getElementById("exampleModal");
  if (window.bootstrap && modalElement) {
    var modalInstance = window.bootstrap.Modal.getInstance(modalElement);
    if (modalInstance) {
      modalInstance.hide();
    } else {
      new window.bootstrap.Modal(modalElement).hide();
    }
  }
}

function setModalTitle(title) {
  var modalTitle = document.querySelector("#exampleModal .modal-title");
  if (modalTitle) {
    modalTitle.textContent = title;
  }
}

function addContact() {
  if (contactNameInput.value.trim() === "") {
    Swal.fire({
      icon: "error",
      title: "Missing Name",
      text: "Please enter contact name!",
    });
    return;
  }

  if (contactPhoneInput.value.trim() === "") {
    Swal.fire({
      icon: "error",
      title: "Missing Phone Number",
      text: "Please enter phone number!",
    });
    return;
  }

  if (isPhoneExist(contactPhoneInput.value.trim())) {
    Swal.fire({
      icon: "error",
      title: "Duplicate Phone Number",
      text: "This phone number already exists!",
    });
    return;
  }

  var nameValid = isContactInputsValid(
    contactRegex.contactNameRegex,
    contactNameInput,
  );
  var phoneValid = isContactInputsValid(
    contactRegex.contactPhoneRegex,
    contactPhoneInput,
  );
  var emailValid =
    contactEmailInput.value.trim() === "" ||
    isContactInputsValid(contactRegex.contactEmailRegex, contactEmailInput);
  var addressValid =
    contactAddressInput.value.trim() === "" ||
    isContactInputsValid(contactRegex.contactAddressRegex, contactAddressInput);

  if (nameValid && phoneValid && emailValid && addressValid) {
    var imageName =
      contactImageInput.files && contactImageInput.files[0]
        ? contactImageInput.files[0].name
        : "placeholder.png";
    var contact = {
      image: `./images/${imageName}`,
      name: contactNameInput.value.trim(),
      phone: contactPhoneInput.value.trim(),
      email: contactEmailInput.value.trim(),
      address: contactAddressInput.value.trim(),
      group: contactGroupSelect.value,
      notes: contactNotesInput.value.trim(),
      isFavorite: favoriteContact.checked,
      isEmergency: emergencyContact.checked,
      favList: 0,
      emeList: 0,
    };

    contacts.push(contact);
    localStorage.setItem("contacts", JSON.stringify(contacts));

    displayContacts();
    renderFavoriteAndEmergencyList();
    resetAllInputs();
    setModalTitle("Add New Contact");
    isUpdateMode = false;
    closeModal();

    Swal.fire({
      title: "Added!",
      text: "Contact has been added successfully!",
      icon: "success",
    });
  } else {
    Swal.fire({
      icon: "error",
      title: "Missing Data",
      text: "Please enter valid data!",
    });
  }
}
function generateAvatarBox(name) {
  var words = name.trim().split(" ");
  var initials = "";

  if (words[0]) {
    initials += words[0][0];
  }

  if (words[1]) {
    initials += words[1][0];
  }
  return initials.toUpperCase();
}

function resetAllInputs() {
  if (contactImageInput) {
    contactImageInput.value = "";
  }
  contactNameInput.value = "";
  contactPhoneInput.value = "";
  contactEmailInput.value = "";
  contactAddressInput.value = "";
  contactGroupSelect.value = "";
  contactNotesInput.value = "";
  favoriteContact.checked = false;
  emergencyContact.checked = false;

  if (contactPreview) {
    contactPreview.src = "";
    contactPreview.classList.add("d-none");
  }
  if (userLogo) {
    userLogo.classList.remove("d-none");
  }

  contactNameInput.classList.remove("is-valid", "is-invalid");
  contactPhoneInput.classList.remove("is-valid", "is-invalid");
  contactEmailInput.classList.remove("is-valid", "is-invalid");
  contactAddressInput.classList.remove("is-valid", "is-invalid");
}

function isFavoriteContact(index) {
  contacts[index].isFavorite = !contacts[index].isFavorite;
  localStorage.setItem("contacts", JSON.stringify(contacts));
  renderFavoriteAndEmergencyList();
  if (searchInput.value) {
    searchContacts();
  } else {
    displayContacts();
  }
}

function isEmergencyContact(index) {
  contacts[index].isEmergency = !contacts[index].isEmergency;
  localStorage.setItem("contacts", JSON.stringify(contacts));
  renderFavoriteAndEmergencyList();
  if (searchInput.value) {
    searchContacts();
  } else {
    displayContacts();
  }
}

function hasPlaceholderImage(imagePath) {
  return !imagePath || imagePath.includes("placeholder.png");
}

function displayContacts(contactsList = contacts) {
  var contactsContainer = "";
  var totalContactsElement = "";
  var numberOfContactsElement = "";

  if (contactsList.length === 0) {
    document.getElementById("cards").innerHTML = `
    <div class="no-contats mx-auto text-center mt-5">
      <div class="icon mx-auto mb-3">
        <i class="fa-solid fa-address-book"></i>
      </div>
      <p class="m-0 text-black-50 fw-bold">No contacts found</p>
      <p class="m-0 text-body-tertiary">Click "Add Contact" to get started</p>
    </div>`;

    document.getElementById("totalContacts").innerHTML = `
                    <p class="stat-label fw-bold">TOTAL</p>
                <p class="stat-value">${contactsList.length}</p>
    `;
    document.getElementById("numberOfContacts").innerHTML = `
    ${contactsList.length}
    `;

    return;
  }

  totalContactsElement += `
                    <p class="stat-label fw-bold">TOTAL</p>
                <p class="stat-value">${contactsList.length}</p>
    `;

  numberOfContactsElement += `
    ${contactsList.length}
    `;

  for (var i = 0; i < contactsList.length; i++) {
    var contactImage = contactsList[i].image || "./images/placeholder.png";
    var usePlaceholder = hasPlaceholderImage(contactImage);

    contactsContainer += `
                        <div class="col-12 col-sm-6">
                  <div class="card rounded-4 border-0 shadow-sm">
                    <div class="card-body">
                      <div class="d-flex align-items-start mb-3">
                        <div class="${usePlaceholder ? "avatar-box" : "img-box"} me-3">

                        <span class="${usePlaceholder ? "d-block" : "d-none"}">${generateAvatarBox(contactsList[i].name)}</span>
                      
                        <div>
                        <div class="${contactsList[i].isFavorite ? "fav-badge" : "d-none"}"><i class="fa-solid fa-star"></i></div>
                        <div class="${contactsList[i].isEmergency ? "eme-badge" : "d-none"}"><i class="fa-solid fa-heartbeat"></i></div>
                            </div>
                          <img
                            src="${contactImage}"
                            alt=""
                            class="img-fluid rounded-4 ${usePlaceholder ? "d-none" : "img-fluid"}"
                          />
                        </div>
                        <div>
                          <h3 class="h6 fw-bold mb-1">${contactsList[i].name}</h3>
                          <div
                            class="d-flex align-items-center text-muted small"
                          >
                            <span class="icon-sm bg-blue me-2"
                              ><i class="fa-solid fa-phone fa-xs"></i
                            ></span>
                            ${contactsList[i].phone}
                          </div>
                        </div>
                      </div>

                      <div class="contact-info">
                        <div class="d-flex small align-items-center mb-2">
                          <span class="icon-md bg-purple me-1"
                            ><i class="fa-solid fa-envelope fa-xs"></i
                          ></span>
                          <span class="text-secondary"
                            >${contactsList[i].email}</span
                          >
                        </div>
                        <div class="d-flex align-items-center mb-3 small">
                          <span class="icon-md bg-green me-1"
                            ><i class="fa-solid fa-map-marker-alt fa-xs"></i
                          ></span>
                          <span class="text-secondary"
                            >${contactsList[i].address}</span
                          >
                        </div>
                        <span class="badge ${contactsList[i].group === "Family" ? "badge-family" : contactsList[i].group === "Friends" ? "badge-friends" : contactsList[i].group === "Work" ? "badge-work" : contactsList[i].group === "School" ? "badge-school" : contactsList[i].group === "Other" ? "badge-other" : "d-none"} p-2">${contactsList[i].group}</span>
                        ${contactsList[i].isEmergency ? '<span class="badge badge-emergency p-2"><i class="fa-solid fa-heartbeat"></i> Emergency</span>' : ""}
                      </div>
                    </div>

                    <div
                      class="card-footer bg-light border-0 px-3 py-1 d-flex align-items-center justify-content-between"
                    >
                      <div class="d-flex gap-2 small">
                        <a href="tel:${contactsList[i].phone}" class="link bg-soft-green">
                          <i class="fa-solid fa-phone text-success"></i>
                        </a>
                        <a href="mailto:${contactsList[i].email}" class="link bg-soft-purple">
                          <i class="fa-solid fa-envelope text-purple"></i>
                        </a>
                      </div>
                      <div class="d-flex gap-3 text-muted">
                        <button
                          onclick="isFavoriteContact(${contactsList[i].oldIndex ?? i})"
                          class="border-0 bg-transparent favorite-btn btn-action"
                        >
                          <i
                            class="${contactsList[i].isFavorite ? "fa-solid" : "fa-regular"} fa-star cursor-pointer fa-sm ${contactsList[i].isFavorite ? "text-warning" : "text-black-50"}"
                          ></i>
                        </button>
                        <button
                          onclick="isEmergencyContact(${contactsList[i].oldIndex ?? i})"
                          class="border-0 bg-transparent emergency-btn btn-action"
                        >
                          <i
                            class="${contactsList[i].isEmergency ? "fa-solid" : "fa-regular"} ${contactsList[i].isEmergency ? "fa-heartbeat" : "fa-heart"} cursor-pointer fa-sm ${contactsList[i].isEmergency ? "text-danger" : "text-black-50"}"
                          ></i>
                        </button>
                        <button
                          class="border-0 bg-transparent edit-btn btn-action"
                          data-bs-toggle="modal"
                          data-bs-target="#exampleModal"
                          onclick="setDataToModal(${contactsList[i].oldIndex ?? i})"
                        >
                          <i
                            class="fa-solid fa-pencil cursor-pointer fa-sm text-black-50"
                          ></i>
                        </button>
                        <button
                          onclick="deleteContact(${contactsList[i].oldIndex ?? i})"
                          class="border-0 bg-transparent delete-btn btn-action"
                        >
                          <i
                            class="fa-solid fa-trash-alt cursor-pointer fa-sm text-black-50"
                          ></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
        `;
  }

  document.getElementById("totalContacts").innerHTML = totalContactsElement;
  document.getElementById("numberOfContacts").innerHTML =
    numberOfContactsElement;
  document.getElementById("cards").innerHTML = contactsContainer;
}

function renderFavoriteAndEmergencyList() {
  var emergencyCounter = 0;
  var favoriteCounter = 0;
  var totalFavoriteElement = "";
  var totalEmergencyElement = "";
  var favoriteContactsHTML = "";
  var emergencyContactsHTML = "";
  for (var i = 0; i < contacts.length; i++) {
    var favoriteImage = contacts[i].image || "./images/placeholder.png";
    var favoriteUsePlaceholder = hasPlaceholderImage(favoriteImage);

    if (contacts[i].isFavorite) {
      favoriteCounter++;
      favoriteContactsHTML += `
                          <div
                    class="bottom d-flex align-items-center justify-content-between mb-lg-2"
                  >
                    <div class="info d-flex align-items-center gap-3">
                        <div class="${favoriteUsePlaceholder ? "avatar-box" : "img-box"} me-3">

                        <span class="${favoriteUsePlaceholder ? "d-block" : "d-none"}">${generateAvatarBox(contacts[i].name)}</span>
                      
                          <img
                            src="${favoriteImage}"
                            alt=""
                            class="img-fluid rounded-4 ${favoriteUsePlaceholder ? "d-none" : "img-fluid"}"
                          />
                        </div>
                      <div>
                        <h4 class="mb-0">${contacts[i].name}</h4>
                        <p>${contacts[i].phone}</p>
                      </div>
                    </div>
                    <div class="icon-fav">
                      <i class="fa-solid fa-phone text-success"></i>
                    </div>
                  </div>
        `;
    }
    var emergencyImage = contacts[i].image || "./images/placeholder.png";
    var emergencyUsePlaceholder = hasPlaceholderImage(emergencyImage);

    if (contacts[i].isEmergency) {
      emergencyCounter++;
      emergencyContactsHTML += `                  <div
                    class="bottom d-flex align-items-center justify-content-between mb-lg-2"
                  >
                    <div class="info d-flex align-items-center gap-3">
                             <div class="${emergencyUsePlaceholder ? "avatar-box" : "img-box"} me-3">

                        <span class="${emergencyUsePlaceholder ? "d-block" : "d-none"}">${generateAvatarBox(contacts[i].name)}</span>
                      
                          <img
                            src="${emergencyImage}"
                            alt=""
                            class="img-fluid rounded-3 ${emergencyUsePlaceholder ? "d-none" : "img-fluid"}"
                          />
                        </div>
                      <div>
                        <h4 class="mb-0">${contacts[i].name}</h4>
                        <p>${contacts[i].phone}</p>
                      </div>
                    </div>
                    <div class="icon-eme">
                      <i class="fa-solid fa-phone text-danger"></i>
                    </div>
                  </div>`;
    }
  }
  totalFavoriteElement += `
                   <p class="stat-label fw-bold">TOTAL</p>
               <p class="stat-value">${favoriteCounter}</p>
   `;
  if (favoriteCounter === 0) {
    favoriteContactsHTML = `
    <div class="no-contacts mx-auto text-center text-black-50 mt-4 mb-4">
      <p>No favorite contacts yet</p>
    </div>
  `;
  }
  if (emergencyCounter === 0) {
    emergencyContactsHTML = `
    <div class="no-contacts mx-auto text-center text-black-50 mt-4 mb-4">
      <p>No emergency contacts yet</p>
    </div>
  `;
  }

  totalEmergencyElement += `
                    <p class="stat-label fw-bold">TOTAL</p>
                <p class="stat-value">${emergencyCounter}</p>
    `;
  document.getElementById("favoriteContactsList").innerHTML =
    favoriteContactsHTML;
  document.getElementById("emergencyContactsList").innerHTML =
    emergencyContactsHTML;
  document.getElementById("totalFavoriteContacts").innerHTML =
    totalFavoriteElement;
  document.getElementById("totalEmergencyContacts").innerHTML =
    totalEmergencyElement;
}

function deleteContact(index) {
  Swal.fire({
    title: "Delete Contact?",
    text:
      "Are you sure you want to delete " +
      contacts[index].name +
      "? This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#606773",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      contacts.splice(index, 1);
      localStorage.setItem("contacts", JSON.stringify(contacts));
      displayContacts();
      renderFavoriteAndEmergencyList();
      Swal.fire({
        title: "Deleted!",
        text: "Your file has been deleted.",
        icon: "success",
      });
    }
  });
}

function searchContacts() {
  var searchTerm = searchInput.value.trim();
  if (searchTerm === "") {
    displayContacts();
    return;
  }

  var searchResults = [];

  for (var i = 0; i < contacts.length; i++) {
    var name = (contacts[i].name || "").toLowerCase();
    var phone = (contacts[i].phone || "").toLowerCase();
    var email = (contacts[i].email || "").toLowerCase();

    if (
      name.includes(searchTerm.toLowerCase()) ||
      phone.includes(searchTerm.toLowerCase()) ||
      email.includes(searchTerm.toLowerCase())
    ) {
      searchResults.push({ ...contacts[i], oldIndex: i });
    }
  }
  displayContacts(searchResults);
}

function setDataToModal(index) {
  isUpdateMode = true;
  updatedIndex = index;
  setModalTitle("Update Contact");

  var contact = contacts[index];
  contactNameInput.value = contact.name;
  contactPhoneInput.value = contact.phone;
  contactEmailInput.value = contact.email;
  contactAddressInput.value = contact.address;
  contactGroupSelect.value = contact.group;
  contactNotesInput.value = contact.notes || "";
  favoriteContact.checked = contact.isFavorite;
  emergencyContact.checked = contact.isEmergency;

  if (contactPreview) {
    if (contact.image && !hasPlaceholderImage(contact.image)) {
      contactPreview.src = contact.image;
      contactPreview.classList.remove("d-none");
      if (userLogo) {
        userLogo.classList.add("d-none");
      }
    } else {
      contactPreview.src = "";
      contactPreview.classList.add("d-none");
      if (userLogo) {
        userLogo.classList.remove("d-none");
      }
    }
  }
}

var updatedIndex;

function updateContact() {
  if (contactNameInput.value.trim() === "") {
    Swal.fire({
      icon: "error",
      title: "Missing Name",
      text: "Please enter contact name!",
    });
    return;
  }

  if (contactPhoneInput.value.trim() === "") {
    Swal.fire({
      icon: "error",
      title: "Missing Phone Number",
      text: "Please enter phone number!",
    });
    return;
  }

  for (var i = 0; i < contacts.length; i++) {
    if (
      i !== updatedIndex &&
      (contacts[i].phone || "").toLowerCase() ===
        contactPhoneInput.value.trim().toLowerCase()
    ) {
      Swal.fire({
        icon: "error",
        title: "Duplicate Phone Number",
        text: "This phone number already exists for another contact!",
      });
      return;
    }
  }

  if (
    isContactInputsValid(contactRegex.contactNameRegex, contactNameInput) &&
    isContactInputsValid(contactRegex.contactPhoneRegex, contactPhoneInput) &&
    isContactInputsValid(contactRegex.contactEmailRegex, contactEmailInput) &&
    isContactInputsValid(contactRegex.contactAddressRegex, contactAddressInput)
  ) {
    contacts[updatedIndex].name = contactNameInput.value.trim();
    contacts[updatedIndex].phone = contactPhoneInput.value.trim();
    contacts[updatedIndex].email = contactEmailInput.value.trim();
    contacts[updatedIndex].address = contactAddressInput.value.trim();
    contacts[updatedIndex].group = contactGroupSelect.value;
    contacts[updatedIndex].notes = contactNotesInput.value.trim();
    contacts[updatedIndex].isFavorite = favoriteContact.checked;
    contacts[updatedIndex].isEmergency = emergencyContact.checked;

    if (contactImageInput.files.length > 0) {
      contacts[updatedIndex].image =
        `./images/${contactImageInput.files[0].name}`;
    }

    localStorage.setItem("contacts", JSON.stringify(contacts));
    displayContacts();
    renderFavoriteAndEmergencyList();
    resetAllInputs();
    setModalTitle("Add New Contact");

    isUpdateMode = false;
    closeModal();

    Swal.fire({
      title: "Updated!",
      text: "Contact has been updated successfully.",
      icon: "success",
      draggable: false,
    });
  } else {
    Swal.fire({
      icon: "error",
      title: "Invalid Data",
      text: "Please check the red fields and enter valid data!",
    });
  }
}

function saveContact() {
  if (isUpdateMode) {
    updateContact();
  } else {
    addContact();
  }
}

function isContactInputsValid(regex, contactInput) {
  var value = contactInput.value.trim();
  var errorText = contactInput.nextElementSibling;

  if (value === "") {
    contactInput.classList.remove("is-valid");
    contactInput.classList.add("is-invalid");
    if (errorText) {
      errorText.classList.remove("d-none");
      errorText.classList.add("d-block");
    }
    return false;
  }

  if (regex.test(value)) {
    contactInput.classList.remove("is-invalid");
    contactInput.classList.add("is-valid");
    if (errorText) {
      errorText.classList.add("d-none");
      errorText.classList.remove("d-block");
    }
    return true;
  } else {
    contactInput.classList.remove("is-valid");
    contactInput.classList.add("is-invalid");
    if (errorText) {
      errorText.classList.remove("d-none");
      errorText.classList.add("d-block");
    }
    return false;
  }
}

function previewImage() {
  if (!contactImageInput.files || contactImageInput.files.length === 0) {
    if (contactPreview) {
      contactPreview.src = "";
      contactPreview.classList.add("d-none");
    }
    if (userLogo) {
      userLogo.classList.remove("d-none");
    }
    return;
  }

  if (contactPreview) {
    contactPreview.src = URL.createObjectURL(contactImageInput.files[0]);
    contactPreview.classList.remove("d-none");
  }
  if (userLogo) {
    userLogo.classList.add("d-none");
  }
}
