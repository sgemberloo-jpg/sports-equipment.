const profileForm = document.querySelector("#profile-form");
const profileName = document.querySelector("#profile-name");
const profileEmail = document.querySelector("#profile-email");
const profileSave = document.querySelector("#profile-save");
const profileSearch = document.querySelector("#profile-search");
const profileList = document.querySelector("#profile-list");
const profileStatus = document.querySelector("#profile-status");
const profilesStorageKey = "qubda-store-profiles";
let editingProfileId = null;

function setProfileStatus(message, state) {
  profileStatus.textContent = message;
  if (state) {
    profileStatus.dataset.state = state;
  } else {
    delete profileStatus.dataset.state;
  }
}

function readProfiles() {
  const savedProfiles = window.localStorage.getItem(profilesStorageKey);
  if (!savedProfiles) return [];

  const profiles = JSON.parse(savedProfiles);
  if (!Array.isArray(profiles) || profiles.some((profile) =>
    !profile ||
    typeof profile.id !== "string" ||
    typeof profile.name !== "string" ||
    typeof profile.email !== "string"
  )) {
    throw new Error("بيانات الحسابات المحفوظة غير صالحة.");
  }
  return profiles;
}

function saveProfiles(profiles) {
  window.localStorage.setItem(profilesStorageKey, JSON.stringify(profiles));
}

function renderProfiles() {
  let profiles;
  try {
    profiles = readProfiles();
  } catch (error) {
    profileList.replaceChildren();
    setProfileStatus(`تعذر قراءة الحسابات المحفوظة: ${error.message}`, "error");
    return;
  }

  const searchTerm = profileSearch.value.trim().toLocaleLowerCase();
  const filteredProfiles = profiles.filter((profile) =>
    `${profile.name} ${profile.email}`.toLocaleLowerCase().includes(searchTerm)
  );
  profileList.replaceChildren();

  if (filteredProfiles.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.textContent = searchTerm ? "لا توجد نتائج مطابقة." : "لا توجد حسابات محفوظة.";
    profileList.append(emptyMessage);
  }

  filteredProfiles.forEach((profile) => {
    const item = document.createElement("li");
    const details = document.createElement("div");
    const name = document.createElement("strong");
    const email = document.createElement("span");
    const actions = document.createElement("div");
    const editButton = document.createElement("button");
    const deleteButton = document.createElement("button");

    details.className = "profile-details";
    name.textContent = profile.name;
    email.textContent = profile.email;
    details.append(name, email);

    actions.className = "profile-actions";
    editButton.type = "button";
    editButton.dataset.action = "edit";
    editButton.dataset.id = profile.id;
    editButton.textContent = "تعديل";
    deleteButton.type = "button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = profile.id;
    deleteButton.textContent = "حذف";
    actions.append(editButton, deleteButton);

    item.append(details, actions);
    profileList.append(item);
  });
}

if (profileForm) {
  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = profileName.value.trim();
    const email = profileEmail.value.trim();
    if (!name || !email) {
      setProfileStatus("أدخل الاسم والبريد الإلكتروني.", "error");
      return;
    }

    try {
      const profiles = readProfiles();
      const normalizedEmail = email.toLocaleLowerCase();
      const duplicateEmail = profiles.some((profile) =>
        profile.email.toLocaleLowerCase() === normalizedEmail &&
        profile.id !== editingProfileId
      );
      if (duplicateEmail) {
        setProfileStatus("هذا البريد محفوظ مسبقًا.", "error");
        return;
      }

      if (editingProfileId) {
        const profile = profiles.find((item) => item.id === editingProfileId);
        if (!profile) {
          editingProfileId = null;
          throw new Error("تعذر العثور على الحساب المطلوب تعديله.");
        }
        profile.name = name;
        profile.email = email;
      } else {
        const id = window.crypto && window.crypto.randomUUID
          ? window.crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        profiles.push({ id, name, email });
      }

      saveProfiles(profiles);
      profileForm.reset();
      editingProfileId = null;
      profileSave.textContent = "حفظ";
      setProfileStatus("تم حفظ الحساب.");
      renderProfiles();
    } catch (error) {
      setProfileStatus(`تعذر حفظ الحساب: ${error.message}`, "error");
    }
  });

  profileForm.addEventListener("reset", () => {
    editingProfileId = null;
    profileSave.textContent = "حفظ";
  });

  profileSearch.addEventListener("input", renderProfiles);

  profileList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    try {
      const profiles = readProfiles();
      const profile = profiles.find((item) => item.id === button.dataset.id);
      if (!profile) {
        setProfileStatus("لم يعد هذا الحساب موجودًا.", "error");
        renderProfiles();
        return;
      }

      if (button.dataset.action === "edit") {
        editingProfileId = profile.id;
        profileName.value = profile.name;
        profileEmail.value = profile.email;
        profileSave.textContent = "حفظ التعديلات";
        setProfileStatus("عدّل البيانات ثم احفظ التغييرات.");
        profileName.focus();
        return;
      }

      if (button.dataset.action === "delete" && window.confirm(`هل تريد حذف حساب ${profile.name}؟`)) {
        saveProfiles(profiles.filter((item) => item.id !== profile.id));
        if (editingProfileId === profile.id) {
          profileForm.reset();
        }
        setProfileStatus("تم حذف الحساب.");
        renderProfiles();
      }
    } catch (error) {
      setProfileStatus(`تعذر تنفيذ العملية: ${error.message}`, "error");
    }
  });

  renderProfiles();
}

const requestForm = document.querySelector("#product-request-form");
const requestResult = document.querySelector("#request-result");

if (requestForm) {
  requestForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const productSelect = document.querySelector("#request-product");
    const selectedProduct = productSelect.selectedOptions[0];
    const quantity = Number(document.querySelector("#request-quantity").value);
    const city = document.querySelector("#request-city").value;

    if (!selectedProduct.value || !Number.isInteger(quantity) || quantity < 1 || quantity > 99 || !city) {
      requestResult.textContent = "تحقق من اختيار المنتج والمدينة وإدخال كمية صحيحة.";
      requestResult.hidden = false;
      return;
    }

    const total = Number(selectedProduct.dataset.price) * quantity;
    const heading = document.createElement("h3");
    const productLine = document.createElement("p");
    const quantityLine = document.createElement("p");
    const cityLine = document.createElement("p");
    const totalLine = document.createElement("p");
    const demoNotice = document.createElement("p");

    heading.textContent = "مراجعة الطلب";
    productLine.textContent = `المنتج: ${selectedProduct.value}`;
    quantityLine.textContent = `الكمية: ${quantity}`;
    cityLine.textContent = `مدينة التوصيل: ${city}`;
    totalLine.textContent = `الإجمالي التقديري: ${new Intl.NumberFormat("ar-LY").format(total)} د.ل`;
    demoNotice.textContent = "لم يتم إرسال الطلب أو حفظه.";
    requestResult.replaceChildren(heading, productLine, quantityLine, cityLine, totalLine, demoNotice);
    requestResult.hidden = false;
  });

  requestForm.addEventListener("reset", () => {
    requestResult.replaceChildren();
    requestResult.hidden = true;
  });
}
