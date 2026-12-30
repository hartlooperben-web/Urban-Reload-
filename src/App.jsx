
import { useEffect, useState } from "react";
import "./index.css";
import { clearGithubSession } from "./githubApi.js";

const API_URL = "";

export default function App() {
  const [page, setPage] = useState("Home");
  const [search, setSearch] = useState("");

  // Authentication
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [authToken, setAuthToken] = useState("");
  const [permissions, setPermissions] = useState(null);

  // Visitor registration
  const [registerUsername, setRegisterUsername] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [captchaId, setCaptchaId] = useState("");
  const [captchaQuestion, setCaptchaQuestion] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [accountMessage, setAccountMessage] = useState("");
  const [accountError, setAccountError] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  // User management
  const [users, setUsers] = useState([]);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("admin");
  const [adminMessage, setAdminMessage] = useState("");
  const [isManagingUser, setIsManagingUser] = useState(false);

  // Visitor management
  const [visitors, setVisitors] = useState([]);
  const [visitorMessage, setVisitorMessage] = useState("");

  // Weapons
  const [weapons, setWeapons] = useState([]);
  const [weaponsLoading, setWeaponsLoading] = useState(true);
  const [weaponsError, setWeaponsError] = useState("");
  const [weaponMessage, setWeaponMessage] = useState("");
  const [weaponName, setWeaponName] = useState("");
  const [magazineCapacity, setMagazineCapacity] = useState("");
  const [weaponDescription, setWeaponDescription] = useState("");
  const [weaponType, setWeaponType] = useState("");
  const [weaponImageUrl, setWeaponImageUrl] = useState("");
  const [editingWeaponId, setEditingWeaponId] = useState(null);
  const [isSavingWeapon, setIsSavingWeapon] = useState(false);

  // Attachments
  const [attachments, setAttachments] = useState([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState(true);
  const [attachmentsError, setAttachmentsError] = useState("");
  const [attachmentMessage, setAttachmentMessage] = useState("");
  const [attachmentSearch, setAttachmentSearch] = useState("");

  const [attachmentName, setAttachmentName] = useState("");
  const [attachmentType, setAttachmentType] = useState("");
  const [attachmentDescription, setAttachmentDescription] = useState("");
  const [compatibleWeapons, setCompatibleWeapons] = useState("");
  const [attachmentStats, setAttachmentStats] = useState("");
  const [attachmentImageUrl, setAttachmentImageUrl] = useState("");

  const [editingAttachmentId, setEditingAttachmentId] = useState(null);
  const [isSavingAttachment, setIsSavingAttachment] = useState(false);

  // Value List
  const [valueItems, setValueItems] = useState([]);
  const [valueItemsLoading, setValueItemsLoading] = useState(true);
  const [valueItemsError, setValueItemsError] = useState("");
  const [valueMessage, setValueMessage] = useState("");
  const [valueSearch, setValueSearch] = useState("");
  const [valueName, setValueName] = useState("");
  const [valueQuantity, setValueQuantity] = useState("1x");
  const [valueRobux, setValueRobux] = useState("");
  const [editingValueId, setEditingValueId] = useState(null);
  const [isSavingValue, setIsSavingValue] = useState(false);

  // News
  const [news, setNews] = useState([]);
  const [adminNews, setAdminNews] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState("");
  const [newsMessage, setNewsMessage] = useState("");
  const [newsTitle, setNewsTitle] = useState("");
  const [newsContent, setNewsContent] = useState("");
  const [newsStatus, setNewsStatus] = useState("draft");
  const [editingNewsId, setEditingNewsId] = useState(null);
  const [isSavingNews, setIsSavingNews] = useState(false);

  const navigation = [
    "Home",
    "Weapons",
    "Attachments",
    "Value List",
    "Trading",
    "News",
    "Account",
    "Admin",
  ];

  const canEditAttachments = [
    "super_admin",
    "admin",
    "editor",
  ].includes(adminUser?.role);

  // ======================================
  // CAPTCHA
  // ======================================

  async function loadCaptcha() {
    try {
      setAccountError("");

      const response = await fetch(`${API_URL}/api/auth/captcha`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load CAPTCHA.");
      }

      setCaptchaId(data.captchaId);
      setCaptchaQuestion(data.question);
      setCaptchaAnswer("");
    } catch (error) {
      setAccountError(error.message);
    }
  }

  // ======================================
  // VISITOR REGISTRATION
  // ======================================

  async function handleRegister(event) {
    event.preventDefault();

    setAccountError("");
    setAccountMessage("");
    setIsRegistering(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: registerUsername.trim(),
          email: registerEmail.trim(),
          password: registerPassword,
          captchaId,
          captchaAnswer,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed.");
      }

      setRegisterUsername("");
      setRegisterEmail("");
      setRegisterPassword("");
      setCaptchaId("");
      setCaptchaQuestion("");
      setCaptchaAnswer("");

      setAccountMessage(
        "Account created successfully! You can now log in."
      );

      await loadCaptcha();
    } catch (error) {
      setAccountError(error.message);
      await loadCaptcha();
    } finally {
      setIsRegistering(false);
    }
  }

  // ======================================
  // VISITOR MANAGEMENT
  // ======================================

  async function loadVisitors(token = authToken) {
    try {
      const response = await fetch(`${API_URL}/api/admin/visitors`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load visitors.");
      }

      setVisitors(data.visitors || []);
      setVisitorMessage("");
    } catch (error) {
      setVisitorMessage(error.message);
    }
  }

  async function handleVisitorRoleChange(visitorId, role) {
    setVisitorMessage("");
    setIsManagingUser(true);

    try {
      const response = await fetch(
        `${API_URL}/api/admin/visitors/${visitorId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ role }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not change visitor role.");
      }

      await loadVisitors();
      await loadUsers();

      setVisitorMessage("Visitor role updated successfully.");
    } catch (error) {
      setVisitorMessage(error.message);
    } finally {
      setIsManagingUser(false);
    }
  }

  // ======================================
  // WEAPONS
  // ======================================

  async function loadWeapons() {
    setWeaponsLoading(true);
    setWeaponsError("");

    try {
      const response = await fetch(`${API_URL}/api/weapons`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load weapons.");
      }

      setWeapons(data.weapons || []);
    } catch (error) {
      setWeaponsError(error.message);
    } finally {
      setWeaponsLoading(false);
    }
  }

  function resetWeaponForm() {
    setWeaponName("");
    setMagazineCapacity("");
    setWeaponDescription("");
    setWeaponType("");
    setWeaponImageUrl("");
    setEditingWeaponId(null);
  }

  function startEditingWeapon(weapon) {
    setEditingWeaponId(weapon.id);
    setWeaponName(weapon.weapon_name || "");
    setMagazineCapacity(String(weapon.magazine_capacity || ""));
    setWeaponDescription(weapon.description || "");
    setWeaponType(weapon.weapon_type || "");
    setWeaponImageUrl(weapon.image_url || "");
    setWeaponMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSaveWeapon(event) {
    event.preventDefault();

    if (!authToken || !permissions?.editWeapons) {
      setWeaponMessage("You do not have permission to edit weapons.");
      return;
    }

    setIsSavingWeapon(true);
    setWeaponMessage("");

    const weaponData = {
      weapon_name: weaponName.trim(),
      magazine_capacity: Number(magazineCapacity),
      description: weaponDescription.trim(),
      weapon_type: weaponType.trim(),
      image_url: weaponImageUrl.trim(),
    };

    try {
      const isEditing = editingWeaponId !== null;

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/weapons/${editingWeaponId}`
          : `${API_URL}/api/weapons`,
        {
          method: isEditing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(weaponData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save weapon.");
      }

      resetWeaponForm();
      await loadWeapons();

      setWeaponMessage(
        isEditing
          ? "Weapon updated successfully."
          : "Weapon added successfully."
      );
    } catch (error) {
      setWeaponMessage(error.message);
    } finally {
      setIsSavingWeapon(false);
    }
  }

  async function handleDeleteWeapon(weapon) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${weapon.weapon_name}"?`
    );

    if (!confirmed) return;

    setWeaponMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/weapons/${weapon.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not delete weapon.");
      }

      if (editingWeaponId === weapon.id) {
        resetWeaponForm();
      }

      await loadWeapons();
      setWeaponMessage("Weapon deleted successfully.");
    } catch (error) {
      setWeaponMessage(error.message);
    }
  }

  const filteredWeapons = weapons.filter((weapon) => {
    const query = search.toLowerCase();

    return (
      (weapon.weapon_name || "").toLowerCase().includes(query) ||
      (weapon.weapon_type || "").toLowerCase().includes(query) ||
      (weapon.description || "").toLowerCase().includes(query)
    );
  });

  // ======================================
  // ATTACHMENTS
  // ======================================

  async function loadAttachments() {
    setAttachmentsLoading(true);
    setAttachmentsError("");

    try {
      const response = await fetch(`${API_URL}/api/attachments`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load attachments.");
      }

      setAttachments(data.attachments || []);
    } catch (error) {
      setAttachmentsError(error.message);
    } finally {
      setAttachmentsLoading(false);
    }
  }

  function resetAttachmentForm() {
    setAttachmentName("");
    setAttachmentType("");
    setAttachmentDescription("");
    setCompatibleWeapons("");
    setAttachmentStats("");
    setAttachmentImageUrl("");
    setEditingAttachmentId(null);
  }

  function startEditingAttachment(attachment) {
    setEditingAttachmentId(attachment.id);
    setAttachmentName(attachment.attachment_name || "");
    setAttachmentType(attachment.attachment_type || "");
    setAttachmentDescription(attachment.description || "");
    setCompatibleWeapons(attachment.compatible_weapons || "");
    setAttachmentStats(attachment.stats || "");
    setAttachmentImageUrl(attachment.image_url || "");
    setAttachmentMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSaveAttachment(event) {
    event.preventDefault();

    if (!authToken || !canEditAttachments) {
      setAttachmentMessage(
        "You do not have permission to manage attachments."
      );
      return;
    }

    setIsSavingAttachment(true);
    setAttachmentMessage("");

    const attachmentData = {
      attachment_name: attachmentName.trim(),
      attachment_type: attachmentType.trim(),
      description: attachmentDescription.trim(),
      compatible_weapons: compatibleWeapons.trim(),
      stats: attachmentStats.trim(),
      image_url: attachmentImageUrl.trim(),
    };

    try {
      const isEditing = editingAttachmentId !== null;

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/attachments/${editingAttachmentId}`
          : `${API_URL}/api/attachments`,
        {
          method: isEditing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(attachmentData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save attachment.");
      }

      resetAttachmentForm();
      await loadAttachments();

      setAttachmentMessage(
        isEditing
          ? "Attachment updated successfully."
          : "Attachment added successfully."
      );
    } catch (error) {
      setAttachmentMessage(error.message);
    } finally {
      setIsSavingAttachment(false);
    }
  }

  async function handleDeleteAttachment(attachment) {
    if (!authToken || !canEditAttachments) {
      setAttachmentMessage(
        "You do not have permission to delete attachments."
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${attachment.attachment_name}"?`
    );

    if (!confirmed) return;

    setAttachmentMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/attachments/${attachment.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not delete attachment.");
      }

      if (editingAttachmentId === attachment.id) {
        resetAttachmentForm();
      }

      await loadAttachments();
      setAttachmentMessage("Attachment deleted successfully.");
    } catch (error) {
      setAttachmentMessage(error.message);
    }
  }

  const filteredAttachments = attachments.filter((attachment) => {
    const query = attachmentSearch.toLowerCase();

    return (
      (attachment.attachment_name || "").toLowerCase().includes(query) ||
      (attachment.attachment_type || "").toLowerCase().includes(query) ||
      (attachment.description || "").toLowerCase().includes(query) ||
      (attachment.compatible_weapons || "").toLowerCase().includes(query) ||
      (attachment.stats || "").toLowerCase().includes(query)
    );
  });

  // ======================================
  // VALUE LIST
  // ======================================

  async function loadValueItems() {
    setValueItemsLoading(true);
    setValueItemsError("");

    try {
      const response = await fetch(`${API_URL}/api/value-items`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load value list.");
      }

      setValueItems(data.valueItems || []);
    } catch (error) {
      setValueItemsError(error.message);
    } finally {
      setValueItemsLoading(false);
    }
  }

  function resetValueForm() {
    setValueName("");
    setValueQuantity("1x");
    setValueRobux("");
    setEditingValueId(null);
  }

  function startEditingValue(item) {
    setEditingValueId(item.id);
    setValueName(item.item_name);
    setValueQuantity(item.quantity_label);
    setValueRobux(String(item.value_robux));
    setValueMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSaveValue(event) {
    event.preventDefault();

    if (!authToken || !permissions?.editTrading) {
      setValueMessage("You do not have permission to edit the value list.");
      return;
    }

    setIsSavingValue(true);
    setValueMessage("");

    const valueData = {
      item_name: valueName.trim(),
      quantity_label: valueQuantity.trim(),
      value_robux: Number(valueRobux),
    };

    try {
      const isEditing = editingValueId !== null;

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/value-items/${editingValueId}`
          : `${API_URL}/api/value-items`,
        {
          method: isEditing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(valueData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save value item.");
      }

      resetValueForm();
      await loadValueItems();

      setValueMessage(
        isEditing
          ? "Value item updated successfully."
          : "Value item added successfully."
      );
    } catch (error) {
      setValueMessage(error.message);
    } finally {
      setIsSavingValue(false);
    }
  }

  async function handleDeleteValue(item) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.item_name}" (${item.quantity_label})?`
    );

    if (!confirmed) return;

    setValueMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/value-items/${item.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not delete value item.");
      }

      if (editingValueId === item.id) {
        resetValueForm();
      }

      await loadValueItems();
      setValueMessage("Value item deleted successfully.");
    } catch (error) {
      setValueMessage(error.message);
    }
  }

  const filteredValueItems = valueItems.filter((item) => {
    const query = valueSearch.toLowerCase();

    return (
      (item.item_name || "").toLowerCase().includes(query) ||
      (item.quantity_label || "").toLowerCase().includes(query) ||
      String(item.value_robux).includes(query)
    );
  });

  // ======================================
  // INITIAL DATA LOADING
  // ======================================

  useEffect(() => {
    loadWeapons();
    loadAttachments();
    loadNews();
    loadValueItems();
  }, []);

  useEffect(() => {
    if (page === "Account" && !adminUser) {
      loadCaptcha();
    }
  }, [page, adminUser]);

  // ======================================
  // NEWS
  // ======================================

  async function loadNews() {
    setNewsLoading(true);
    setNewsError("");

    try {
      const response = await fetch(`${API_URL}/api/news`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load news.");
      }

      setNews(data.news || []);
    } catch (error) {
      setNewsError(error.message);
    } finally {
      setNewsLoading(false);
    }
  }

  async function loadAdminNews(token = authToken) {
    try {
      const response = await fetch(`${API_URL}/api/admin/news`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load admin news.");
      }

      setAdminNews(data.news || []);
    } catch (error) {
      setNewsMessage(error.message);
    }
  }

  function resetNewsForm() {
    setNewsTitle("");
    setNewsContent("");
    setNewsStatus("draft");
    setEditingNewsId(null);
  }

  function startEditingNews(article) {
    setEditingNewsId(article.id);
    setNewsTitle(article.title);
    setNewsContent(article.content);
    setNewsStatus(article.status);
    setNewsMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSaveNews(event) {
    event.preventDefault();

    if (!authToken || !permissions?.manageNews) {
      setNewsMessage("You do not have permission to manage news.");
      return;
    }

    setIsSavingNews(true);
    setNewsMessage("");

    const articleData = {
      title: newsTitle.trim(),
      content: newsContent.trim(),
      status: newsStatus,
    };

    try {
      const isEditing = editingNewsId !== null;

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/admin/news/${editingNewsId}`
          : `${API_URL}/api/admin/news`,
        {
          method: isEditing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(articleData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save news article.");
      }

      resetNewsForm();

      await loadNews();
      await loadAdminNews();

      setNewsMessage(
        isEditing
          ? "News article updated successfully."
          : "News article created successfully."
      );
    } catch (error) {
      setNewsMessage(error.message);
    } finally {
      setIsSavingNews(false);
    }
  }

  async function handleDeleteNews(article) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${article.title}"?`
    );

    if (!confirmed) return;

    setNewsMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/news/${article.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not delete news article.");
      }

      if (editingNewsId === article.id) {
        resetNewsForm();
      }

      await loadNews();
      await loadAdminNews();

      setNewsMessage("News article deleted successfully.");
    } catch (error) {
      setNewsMessage(error.message);
    }
  }

  // ======================================
  // AUTHENTICATION AND PERMISSIONS
  // ======================================

  async function loadPermissions(token) {
    const response = await fetch(`${API_URL}/api/auth/permissions`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not load permissions.");
    }

    setPermissions(data.permissions);
  }

  async function handleLogin(event) {
    event.preventDefault();

    setLoginError("");
    setIsLoggingIn(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed.");
      }

      setAdminUser(data.user);
      setAuthToken(data.token);
      setPassword("");

      await loadPermissions(data.token);

      if (data.user.role === "super_admin") {
        await loadUsers(data.token);
      }

      if (["super_admin", "admin"].includes(data.user.role)) {
        await loadAdminNews(data.token);
        await loadVisitors(data.token);
      }
    } catch (error) {
      setLoginError(error.message);
    } finally {
      setIsLoggingIn(false);
    }
  }

  function handleLogout() {
    if (authToken) {
      fetch(`${API_URL}/api/auth/logout`, { method: "POST", headers: { Authorization: `Bearer ${authToken}` } }).catch(() => {});
    }
    clearGithubSession();
    setAdminUser(null);
    setAuthToken("");
    setPermissions(null);
    setUsername("");
    setPassword("");
    setLoginError("");
    setUsers([]);
    setVisitors([]);
    setAdminNews([]);
    setAdminMessage("");
    setVisitorMessage("");
    setNewsMessage("");
    setWeaponMessage("");
    setAttachmentMessage("");
    setAttachmentSearch("");
    setValueMessage("");

    resetWeaponForm();
    resetAttachmentForm();
    resetValueForm();
    resetNewsForm();
  }

  // ======================================
  // USER MANAGEMENT
  // ======================================

  async function loadUsers(token = authToken) {
    try {
      const response = await fetch(`${API_URL}/api/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load users.");
      }

      setUsers(data.users || []);
      setAdminMessage("");
    } catch (error) {
      setAdminMessage(error.message);
    }
  }

  async function handleCreateUser(event) {
    event.preventDefault();
    setAdminMessage("");

    try {
      const response = await fetch(`${API_URL}/api/admin/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          username: newUsername.trim(),
          password: newPassword,
          role: newRole,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not create account.");
      }

      setNewUsername("");
      setNewPassword("");
      setNewRole("admin");

      await loadUsers();

      setAdminMessage(
        `Account "${data.user.username}" created successfully.`
      );
    } catch (error) {
      setAdminMessage(error.message);
    }
  }

  async function handleChangeRole(userId, role) {
    setAdminMessage("");
    setIsManagingUser(true);

    try {
      const response = await fetch(
        `${API_URL}/api/admin/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ role }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not change role.");
      }

      await loadUsers();
      await loadVisitors();

      setAdminMessage("Account role updated successfully.");
    } catch (error) {
      setAdminMessage(error.message);
    } finally {
      setIsManagingUser(false);
    }
  }

  async function handleDeleteUser(user) {
    if (user.role === "super_admin") {
      setAdminMessage("The Super Admin account cannot be deleted here.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${user.username}"?`
    );

    if (!confirmed) return;

    setAdminMessage("");
    setIsManagingUser(true);

    try {
      const response = await fetch(
        `${API_URL}/api/admin/users/${user.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not delete account.");
      }

      await loadUsers();
      await loadVisitors();

      setAdminMessage(`Account "${user.username}" deleted successfully.`);
    } catch (error) {
      setAdminMessage(error.message);
    } finally {
      setIsManagingUser(false);
    }
  }

  // ======================================
  // NEWS ARTICLE DISPLAY
  // ======================================

  function NewsArticle({ article, featured = false }) {
    return (
      <article
        className="category-card"
        style={{
          marginBottom: "20px",
          borderColor: featured ? "#a52b2b" : undefined,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "16px",
          }}
        >
          <span className="section-label">
            {featured ? "LATEST NEWS" : "UPDATE HISTORY"}
          </span>

          {featured && (
            <span className="section-label" style={{ color: "#ff6666" }}>
              FEATURED UPDATE
            </span>
          )}
        </div>

        <h2 style={{ marginBottom: "16px" }}>{article.title}</h2>

        <p
          style={{
            whiteSpace: "pre-wrap",
            lineHeight: "1.8",
            overflowWrap: "anywhere",
          }}
        >
          {article.content}
        </p>

        <p
          style={{
            color: "#999",
            fontSize: "12px",
            marginTop: "20px",
          }}
        >
          {article.published_at
            ? `PUBLISHED: ${new Date(article.published_at).toLocaleString()}`
            : ""}
        </p>
      </article>
    );
  }

  // ======================================
  // WEBSITE
  // ======================================

  return (
    <div className="app">
      <header className="navbar">
        <button className="brand" onClick={() => setPage("Home")}>
          <span className="brand-mark">UR</span>
          <span className="brand-name">
            URBAN<span>RELOAD</span>
            <small>COMMUNITY WIKI</small>
          </span>
        </button>

        <nav>
          {navigation.map((item) => (
            <button
              key={item}
              className={page === item ? "nav-link active" : "nav-link"}
              onClick={() => setPage(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="nav-status">
          <span className="status-dot" />
          COMMUNITY WIKI
        </div>
      </header>

      <main>
        {/* HOME */}
        {page === "Home" && (
          <>
            <section className="hero">
              <div className="hero-content">
                <div className="hero-label">
                  <span /> THE URBAN RELOAD COMMUNITY
                </div>

                <h1>
                  YOUR GAME.
                  <br />
                  YOUR <span>KNOWLEDGE.</span>
                </h1>

                <p>
                  Everything you need to know about Urban Reload.
                  Discover weapons, explore information and learn more.
                </p>

                <div className="hero-buttons">
                  <button
                    className="btn-primary"
                    onClick={() => setPage("Weapons")}
                  >
                    EXPLORE WEAPONS <span>→</span>
                  </button>

                  <button
                    className="btn-secondary"
                    onClick={() => setPage("News")}
                  >
                    LATEST NEWS
                  </button>
                </div>

                <div className="hero-bottom">
                  <span>COMMUNITY KNOWLEDGE BASE</span>
                  <span>EST. 2026</span>
                </div>
              </div>

              <div className="hero-decoration">UR</div>
            </section>

            <section className="welcome-section">
              <div className="section-top">
                <div>
                  <span className="section-label">EXPLORE</span>
                  <h2>WELCOME TO THE WIKI</h2>
                  <p>
                    Your central destination for Urban Reload information.
                  </p>
                </div>

                <span className="section-index">01 / 05</span>
              </div>

              <div className="category-grid">
                <button
                  className="category-card"
                  onClick={() => setPage("Weapons")}
                >
                  <span className="category-number">01</span>
                  <div className="category-icon">✦</div>
                  <h3>WEAPONS</h3>
                  <p>Discover weapons, information and statistics.</p>
                  <span className="category-link">EXPLORE WEAPONS →</span>
                </button>

                <button
                  className="category-card"
                  onClick={() => setPage("Attachments")}
                >
                  <span className="category-number">02</span>
                  <div className="category-icon">⌖</div>
                  <h3>ATTACHMENTS</h3>
                  <p>Discover weapon attachments and their statistics.</p>
                  <span className="category-link">
                    EXPLORE ATTACHMENTS →
                  </span>
                </button>

                <button
                  className="category-card"
                  onClick={() => setPage("Value List")}
                >
                  <span className="category-number">03</span>
                  <div className="category-icon">₽</div>
                  <h3>VALUE LIST</h3>
                  <p>Explore item values and Robux prices.</p>
                  <span className="category-link">
                    VIEW VALUE LIST →
                  </span>
                </button>

                <button
                  className="category-card"
                  onClick={() => setPage("Trading")}
                >
                  <span className="category-number">04</span>
                  <div className="category-icon">↗</div>
                  <h3>TRADING</h3>
                  <p>Explore trading guides and information.</p>
                  <span className="category-link">EXPLORE TRADING →</span>
                </button>

                <button
                  className="category-card"
                  onClick={() => setPage("News")}
                >
                  <span className="category-number">05</span>
                  <div className="category-icon">▤</div>
                  <h3>NEWS & UPDATES</h3>
                  <p>Stay informed about the latest game updates.</p>
                  <span className="category-link">READ THE NEWS →</span>
                </button>

                <button
                  className="category-card"
                  onClick={() => setPage("Admin")}
                >
                  <span className="category-number">06</span>
                  <div className="category-icon">⌘</div>
                  <h3>ADMINISTRATION</h3>
                  <p>Access the administration area.</p>
                  <span className="category-link">ADMIN PANEL →</span>
                </button>
              </div>
            </section>

            <section className="about-section">
              <div className="about-content">
                <span className="section-label">ABOUT THIS PROJECT</span>
                <h2>
                  BUILT FOR THE
                  <br />
                  <span>COMMUNITY.</span>
                </h2>

                <p>
                  Urban Reload Wiki is an independent community project
                  created to organize useful game information in one place.
                </p>
              </div>

              <div className="about-mark">
                UR<span>.</span>
              </div>
            </section>
          </>
        )}

        {/* ACCOUNT */}
        {page === "Account" && (
          <section className="page-section">
            <span className="section-label">COMMUNITY / ACCOUNT</span>

            <h1>
              YOUR <span>ACCOUNT</span>
            </h1>

            {adminUser ? (
              <div className="login-card">
                <h2>WELCOME, {adminUser.username.toUpperCase()}</h2>
                <p>Role: {adminUser.role.toUpperCase()}</p>
                <p>Your account is active.</p>

                <button className="btn-primary" onClick={handleLogout}>
                  LOG OUT
                </button>
              </div>
            ) : (
              <div className="login-card">
                <h2>CREATE YOUR ACCOUNT</h2>

                <p>
                  Register to access the complete Urban Reload Wiki.
                  New accounts automatically receive the Visitor role.
                </p>

                <form onSubmit={handleRegister}>
                  <label htmlFor="register-username">USERNAME</label>

                  <input
                    id="register-username"
                    className="search-input"
                    value={registerUsername}
                    onChange={(event) =>
                      setRegisterUsername(event.target.value)
                    }
                    placeholder="Choose a username"
                    minLength={3}
                    maxLength={30}
                    pattern="[A-Za-z0-9_-]+"
                    required
                  />

                  <label htmlFor="register-email">EMAIL ADDRESS</label>

                  <input
                    id="register-email"
                    className="search-input"
                    type="email"
                    value={registerEmail}
                    onChange={(event) =>
                      setRegisterEmail(event.target.value)
                    }
                    placeholder="Enter your email"
                    maxLength={254}
                    required
                  />

                  <label htmlFor="register-password">PASSWORD</label>

                  <input
                    id="register-password"
                    className="search-input"
                    type="password"
                    value={registerPassword}
                    onChange={(event) =>
                      setRegisterPassword(event.target.value)
                    }
                    placeholder="At least 12 characters"
                    minLength={12}
                    maxLength={200}
                    required
                  />

                  <label>CAPTCHA VERIFICATION</label>

                  <div className="category-card" style={{ margin: "12px 0" }}>
                    <h3>{captchaQuestion || "Loading CAPTCHA..."}</h3>

                    <input
                      className="search-input"
                      value={captchaAnswer}
                      onChange={(event) =>
                        setCaptchaAnswer(event.target.value)
                      }
                      placeholder="Your answer"
                      required
                    />

                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={loadCaptcha}
                      style={{ marginTop: "10px" }}
                    >
                      NEW CAPTCHA
                    </button>
                  </div>

                  {accountError && (
                    <p role="alert" style={{ color: "#ff5555" }}>
                      {accountError}
                    </p>
                  )}

                  {accountMessage && (
                    <p role="status">{accountMessage}</p>
                  )}

                  <button
                    className="btn-primary"
                    type="submit"
                    disabled={isRegistering || !captchaId}
                  >
                    {isRegistering
                      ? "CREATING ACCOUNT..."
                      : "REGISTER ACCOUNT"}
                  </button>
                </form>

                <div style={{ marginTop: "30px" }}>
                  <h3>ALREADY REGISTERED?</h3>

                  <form onSubmit={handleLogin}>
                    <label htmlFor="account-login-username">USERNAME</label>

                    <input
                      id="account-login-username"
                      className="search-input"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      placeholder="Your username"
                      required
                    />

                    <label htmlFor="account-login-password">GITHUB TOKEN</label>

                    <input
                      id="account-login-password"
                      className="search-input"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="GitHub token (repo contents: read/write)"
                      required
                    />

                    {loginError && (
                      <p role="alert" style={{ color: "#ff5555" }}>
                        {loginError}
                      </p>
                    )}

                    <button
                      className="btn-primary"
                      type="submit"
                      disabled={isLoggingIn}
                    >
                      {isLoggingIn ? "LOGGING IN..." : "LOG IN"}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </section>
        )}

        {/* WEAPONS */}
        {page === "Weapons" && (
          <section className="page-section">
            <span className="section-label">DATABASE / WEAPONS</span>

            <h1>
              WEAPON <span>DATABASE</span>
            </h1>

            <p>Explore the Urban Reload weapon database.</p>

            {adminUser && permissions?.editWeapons && (
              <p className="section-label">AUTHORIZED CONTENT EDITOR</p>
            )}

            <input
              className="search-input"
              placeholder="Search weapons..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {adminUser && permissions?.editWeapons && (
              <div className="category-card" style={{ marginTop: "24px" }}>
                <h2>
                  {editingWeaponId !== null ? "EDIT WEAPON" : "ADD NEW WEAPON"}
                </h2>

                <form onSubmit={handleSaveWeapon}>
                  <label htmlFor="weapon-name">WEAPON NAME</label>

                  <input
                    id="weapon-name"
                    className="search-input"
                    placeholder="Enter weapon name"
                    value={weaponName}
                    onChange={(event) => setWeaponName(event.target.value)}
                    maxLength={100}
                    required
                  />

                  <label htmlFor="weapon-capacity">MAGAZINE CAPACITY</label>

                  <input
                    id="weapon-capacity"
                    className="search-input"
                    type="number"
                    placeholder="Enter magazine capacity"
                    value={magazineCapacity}
                    onChange={(event) =>
                      setMagazineCapacity(event.target.value)
                    }
                    min="1"
                    max="1000"
                    required
                  />

                  <label htmlFor="weapon-description">DESCRIPTION</label>

                  <textarea
                    id="weapon-description"
                    className="search-input"
                    placeholder="Enter weapon description"
                    value={weaponDescription}
                    onChange={(event) =>
                      setWeaponDescription(event.target.value)
                    }
                    maxLength={3000}
                    rows={5}
                    style={{ resize: "vertical" }}
                  />

                  <label htmlFor="weapon-type">WEAPON TYPE</label>

                  <input
                    id="weapon-type"
                    className="search-input"
                    placeholder="Example: Assault Rifle"
                    value={weaponType}
                    onChange={(event) => setWeaponType(event.target.value)}
                    maxLength={50}
                    required
                  />

                  <label htmlFor="weapon-image">
                    IMAGE URL
                  </label>

                  <input
                    id="weapon-image"
                    className="search-input"
                    type="url"
                    placeholder="https://example.com/image.png"
                    value={weaponImageUrl}
                    onChange={(event) =>
                      setWeaponImageUrl(event.target.value)
                    }
                    maxLength={2000}
                  />

                  {weaponImageUrl && (
                    <div style={{ marginTop: "15px" }}>
                      <span className="section-label">IMAGE PREVIEW</span>

                      <img
                        src={weaponImageUrl}
                        alt="Weapon preview"
                        style={{
                          display: "block",
                          width: "100%",
                          maxHeight: "240px",
                          objectFit: "contain",
                          marginTop: "10px",
                          borderRadius: "6px",
                        }}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                        onLoad={(event) => {
                          event.currentTarget.style.display = "block";
                        }}
                      />
                    </div>
                  )}

                  {weaponMessage && <p role="status">{weaponMessage}</p>}

                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      flexWrap: "wrap",
                      marginTop: "16px",
                    }}
                  >
                    <button
                      className="btn-primary"
                      type="submit"
                      disabled={isSavingWeapon}
                    >
                      {isSavingWeapon
                        ? "SAVING..."
                        : editingWeaponId !== null
                          ? "SAVE CHANGES"
                          : "ADD WEAPON"}
                    </button>

                    {editingWeaponId !== null && (
                      <button
                        className="btn-secondary"
                        type="button"
                        onClick={resetWeaponForm}
                      >
                        CANCEL
                      </button>
                    )}
                  </div>
                </form>
              </div>
            )}

            {weaponsError && (
              <div className="category-card" style={{ marginTop: "24px" }}>
                <p style={{ color: "#ff7777" }}>{weaponsError}</p>
                <button className="btn-secondary" onClick={loadWeapons}>
                  TRY AGAIN
                </button>
              </div>
            )}

            {weaponsLoading ? (
              <p>Loading weapons...</p>
            ) : filteredWeapons.length === 0 ? (
              <div className="category-card" style={{ marginTop: "24px" }}>
                <h3>NO WEAPONS FOUND</h3>
                <p>
                  {weapons.length === 0
                    ? "No weapons have been added to the database yet."
                    : "No weapons match your search."}
                </p>
              </div>
            ) : (
              <div className="category-grid" style={{ marginTop: "24px" }}>
                {filteredWeapons.map((weapon) => (
                  <article className="category-card" key={weapon.id}>
                    {weapon.image_url && (
                      <img
                        src={weapon.image_url}
                        alt={weapon.weapon_name || "Weapon"}
                        loading="lazy"
                        style={{
                          display: "block",
                          width: "100%",
                          maxHeight: "240px",
                          objectFit: "contain",
                          marginBottom: "18px",
                          borderRadius: "6px",
                        }}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    )}

                    <span className="section-label">
                      {(weapon.weapon_type || "").toUpperCase()}
                    </span>

                    <h3>{(weapon.weapon_name || "").toUpperCase()}</h3>

                    <p>
                      <strong>MAGAZINE CAPACITY:</strong>{" "}
                      {weapon.magazine_capacity}
                    </p>

                    <p>
                      {weapon.description || "No description available."}
                    </p>

                    {adminUser && permissions?.editWeapons && (
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexWrap: "wrap",
                          marginTop: "18px",
                        }}
                      >
                        <button
                          className="btn-secondary"
                          onClick={() => startEditingWeapon(weapon)}
                        >
                          EDIT
                        </button>

                        <button
                          className="btn-primary"
                          style={{ background: "#a52323" }}
                          onClick={() => handleDeleteWeapon(weapon)}
                        >
                          DELETE
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ATTACHMENTS */}
        {page === "Attachments" && (
          <section className="page-section">
            <span className="section-label">
              DATABASE / WEAPON ATTACHMENTS
            </span>

            <h1>
              WEAPON <span>ATTACHMENTS</span>
            </h1>

            <p>
              Explore weapon attachments, compatibility and statistics
              available in Urban Reload.
            </p>

            <input
              className="search-input"
              placeholder="Search attachments..."
              value={attachmentSearch}
              onChange={(event) => setAttachmentSearch(event.target.value)}
            />

            {canEditAttachments && (
              <div className="category-card" style={{ marginTop: "24px" }}>
                <span className="section-label">
                  AUTHORIZED CONTENT EDITOR
                </span>

                <h2 style={{ marginTop: "12px" }}>
                  {editingAttachmentId !== null
                    ? "EDIT ATTACHMENT"
                    : "ADD NEW ATTACHMENT"}
                </h2>

                <form onSubmit={handleSaveAttachment}>
                  <label htmlFor="attachment-name">
                    ATTACHMENT NAME
                  </label>

                  <input
                    id="attachment-name"
                    className="search-input"
                    placeholder="Example: Red Dot Sight"
                    value={attachmentName}
                    onChange={(event) =>
                      setAttachmentName(event.target.value)
                    }
                    maxLength={100}
                    required
                  />

                  <label htmlFor="attachment-type">
                    ATTACHMENT TYPE
                  </label>

                  <input
                    id="attachment-type"
                    className="search-input"
                    placeholder="Example: Optic, Grip, Barrel"
                    value={attachmentType}
                    onChange={(event) =>
                      setAttachmentType(event.target.value)
                    }
                    maxLength={50}
                    required
                  />

                  <label htmlFor="attachment-description">
                    DESCRIPTION
                  </label>

                  <textarea
                    id="attachment-description"
                    className="search-input"
                    placeholder="Describe this attachment..."
                    value={attachmentDescription}
                    onChange={(event) =>
                      setAttachmentDescription(event.target.value)
                    }
                    maxLength={3000}
                    rows={5}
                    style={{ resize: "vertical" }}
                  />

                  <label htmlFor="compatible-weapons">
                    COMPATIBLE WEAPONS
                  </label>

                  <textarea
                    id="compatible-weapons"
                    className="search-input"
                    placeholder="Enter compatible weapons..."
                    value={compatibleWeapons}
                    onChange={(event) =>
                      setCompatibleWeapons(event.target.value)
                    }
                    maxLength={3000}
                    rows={3}
                    style={{ resize: "vertical" }}
                  />

                  <label htmlFor="attachment-stats">
                    ATTACHMENT STATISTICS
                  </label>

                  <textarea
                    id="attachment-stats"
                    className="search-input"
                    placeholder="Enter attachment statistics..."
                    value={attachmentStats}
                    onChange={(event) =>
                      setAttachmentStats(event.target.value)
                    }
                    maxLength={3000}
                    rows={4}
                    style={{ resize: "vertical" }}
                  />

                  <label htmlFor="attachment-image">
                    IMAGE URL
                  </label>

                  <input
                    id="attachment-image"
                    className="search-input"
                    type="url"
                    placeholder="https://example.com/image.png"
                    value={attachmentImageUrl}
                    onChange={(event) =>
                      setAttachmentImageUrl(event.target.value)
                    }
                    maxLength={2000}
                  />

                  {attachmentMessage && (
                    <p role="status" style={{ marginTop: "14px" }}>
                      {attachmentMessage}
                    </p>
                  )}

                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      flexWrap: "wrap",
                      marginTop: "18px",
                    }}
                  >
                    <button
                      className="btn-primary"
                      type="submit"
                      disabled={isSavingAttachment}
                    >
                      {isSavingAttachment
                        ? "SAVING..."
                        : editingAttachmentId !== null
                          ? "SAVE CHANGES"
                          : "ADD ATTACHMENT"}
                    </button>

                    {editingAttachmentId !== null && (
                      <button
                        className="btn-secondary"
                        type="button"
                        onClick={resetAttachmentForm}
                      >
                        CANCEL
                      </button>
                    )}
                  </div>
                </form>
              </div>
            )}

            {!canEditAttachments && attachmentMessage && (
              <p role="status">{attachmentMessage}</p>
            )}

            {attachmentsError && (
              <div className="category-card" style={{ marginTop: "24px" }}>
                <p style={{ color: "#ff7777" }}>
                  {attachmentsError}
                </p>

                <button
                  className="btn-secondary"
                  onClick={loadAttachments}
                >
                  TRY AGAIN
                </button>
              </div>
            )}

            {attachmentsLoading ? (
              <p>Loading attachments...</p>
            ) : filteredAttachments.length === 0 ? (
              <div className="category-card" style={{ marginTop: "24px" }}>
                <h3>NO ATTACHMENTS FOUND</h3>

                <p>
                  {attachments.length === 0
                    ? "No attachments have been added to the database yet."
                    : "No attachments match your search."}
                </p>
              </div>
            ) : (
              <div className="category-grid" style={{ marginTop: "24px" }}>
                {filteredAttachments.map((attachment) => (
                  <article
                    className="category-card"
                    key={attachment.id}
                  >
                    {attachment.image_url && (
                      <img
                        src={attachment.image_url}
                        alt={attachment.attachment_name}
                        loading="lazy"
                        style={{
                          display: "block",
                          width: "100%",
                          maxHeight: "240px",
                          objectFit: "contain",
                          marginBottom: "18px",
                          borderRadius: "6px",
                        }}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    )}

                    <span className="section-label">
                      {(attachment.attachment_type || "ATTACHMENT").toUpperCase()}
                    </span>

                    <h3 style={{ marginTop: "12px" }}>
                      {(attachment.attachment_name || "").toUpperCase()}
                    </h3>

                    <p>
                      {attachment.description ||
                        "No description available."}
                    </p>

                    {attachment.compatible_weapons && (
                      <div style={{ marginTop: "18px" }}>
                        <span className="section-label">
                          COMPATIBLE WEAPONS
                        </span>

                        <p
                          style={{
                            whiteSpace: "pre-wrap",
                            overflowWrap: "anywhere",
                            marginTop: "8px",
                          }}
                        >
                          {attachment.compatible_weapons}
                        </p>
                      </div>
                    )}

                    {attachment.stats && (
                      <div style={{ marginTop: "18px" }}>
                        <span className="section-label">
                          STATISTICS
                        </span>

                        <p
                          style={{
                            whiteSpace: "pre-wrap",
                            overflowWrap: "anywhere",
                            marginTop: "8px",
                          }}
                        >
                          {attachment.stats}
                        </p>
                      </div>
                    )}

                    {canEditAttachments && (
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexWrap: "wrap",
                          marginTop: "20px",
                        }}
                      >
                        <button
                          className="btn-secondary"
                          onClick={() =>
                            startEditingAttachment(attachment)
                          }
                        >
                          EDIT
                        </button>

                        <button
                          className="btn-primary"
                          style={{ background: "#a52323" }}
                          onClick={() =>
                            handleDeleteAttachment(attachment)
                          }
                        >
                          DELETE
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* VALUE LIST */}
        {page === "Value List" && (
          <section className="page-section">
            <span className="section-label">DATABASE / ITEM VALUES</span>

            <h1>
              VALUE <span>LIST</span>
            </h1>

            <div
              className="category-card"
              style={{
                marginTop: "24px",
                marginBottom: "24px",
                borderColor: "#a52b2b",
                textAlign: "center",
              }}
            >
              <h2 style={{ color: "#ff6666" }}>
                1 TICKET = 1 ROBUX
              </h2>

              <p>
                All values are provided as a community reference.
                Prices may change in the future and can be updated
                without prior notice.
              </p>
            </div>

            <p>
              Search the current estimated values of Urban Reload items.
            </p>

            <input
              className="search-input"
              placeholder="Search items..."
              value={valueSearch}
              onChange={(event) => setValueSearch(event.target.value)}
            />

            {valueItemsError && (
              <div className="category-card" style={{ marginTop: "24px" }}>
                <p style={{ color: "#ff7777" }}>{valueItemsError}</p>

                <button
                  className="btn-secondary"
                  onClick={loadValueItems}
                >
                  TRY AGAIN
                </button>
              </div>
            )}

            {valueItemsLoading ? (
              <p>Loading value list...</p>
            ) : filteredValueItems.length === 0 ? (
              <div className="category-card" style={{ marginTop: "24px" }}>
                <h3>NO ITEMS FOUND</h3>
                <p>
                  {valueItems.length === 0
                    ? "There are currently no items in the value list."
                    : "No items match your search."}
                </p>
              </div>
            ) : (
              <div className="category-grid" style={{ marginTop: "24px" }}>
                {filteredValueItems.map((item) => (
                  <article className="category-card" key={item.id}>
                    <span className="section-label">
                      {item.quantity_label}
                    </span>

                    <h3>{item.item_name.toUpperCase()}</h3>

                    <h2 style={{ color: "#ff6666" }}>
                      {Number(item.value_robux).toLocaleString()} ROBUX
                    </h2>
                  </article>
                ))}
              </div>
            )}

            <p
              style={{
                color: "#999",
                fontSize: "12px",
                marginTop: "30px",
              }}
            >
              Values are estimates and are not guaranteed trading prices.
            </p>
          </section>
        )}

        {/* TRADING */}
        {page === "Trading" && (
          <section className="page-section">
            <span className="section-label">COMMUNITY / TRADING</span>

            <h1>
              TRADING <span>RULES</span>
            </h1>

            <p>
              Important information and rules regarding trading in Urban Reload.
            </p>

            <div className="category-grid">
              <article className="category-card">
                <span className="section-label">01 / GENERAL</span>
                <h3>IN-GAME TRADING ONLY</h3>
                <p>
                  All trades must be completed through the official trading
                  system within Urban Reload. Trades outside the game are
                  prohibited.
                </p>
              </article>

              <article className="category-card">
                <span className="section-label">02 / PROHIBITED</span>
                <h3>REAL-MONEY TRADING</h3>
                <p>
                  Trading in-game items, currency or other assets for
                  real-world money is strictly prohibited.
                </p>
              </article>

              <article className="category-card">
                <span className="section-label">03 / PROHIBITED</span>
                <h3>ROBLOX ACCOUNT TRADING</h3>
                <p>
                  Buying, selling, sharing or trading Roblox accounts is
                  strictly prohibited.
                </p>
              </article>

              <article className="category-card">
                <span className="section-label">04 / PROHIBITED</span>
                <h3>THIRD-PARTY TRADING</h3>
                <p>
                  Trades through Discord, external websites or other
                  third-party platforms are not permitted.
                </p>
              </article>

              <article className="category-card">
                <span className="section-label">05 / FAIR PLAY</span>
                <h3>SCAMMING & FRAUD</h3>
                <p>
                  Scamming, misleading players or attempting to steal
                  items through trades is prohibited.
                </p>
              </article>

              <article className="category-card">
                <span className="section-label">06 / SAFETY</span>
                <h3>CHECK BEFORE CONFIRMING</h3>
                <p>
                  Always check the items involved before confirming a trade.
                  Never accept a trade you do not agree with.
                </p>
              </article>

              <article className="category-card">
                <span className="section-label">07 / ENFORCEMENT</span>
                <h3>RULE VIOLATIONS</h3>
                <p>
                  Players who violate these rules may face moderation or
                  disciplinary action according to applicable game and
                  community rules.
                </p>
              </article>
            </div>
          </section>
        )}

        {/* NEWS */}
        {page === "News" && (
          <section className="page-section">
            <span className="section-label">COMMUNITY / ANNOUNCEMENTS</span>

            <h1>
              NEWS & <span>UPDATES</span>
            </h1>

            <p>
              Stay informed about the latest Urban Reload updates and
              announcements.
            </p>

            {newsError && (
              <div className="category-card" style={{ marginTop: "24px" }}>
                <p style={{ color: "#ff7777" }}>{newsError}</p>
                <button className="btn-secondary" onClick={loadNews}>
                  TRY AGAIN
                </button>
              </div>
            )}

            {newsLoading ? (
              <p>Loading news...</p>
            ) : news.length === 0 ? (
              <div className="category-card" style={{ marginTop: "24px" }}>
                <h3>NO NEWS AVAILABLE</h3>
                <p>There are currently no published news articles.</p>
              </div>
            ) : (
              <>
                <div style={{ marginTop: "30px" }}>
                  <NewsArticle article={news[0]} featured />
                </div>

                {news.length > 1 && (
                  <>
                    <div className="section-top" style={{ marginTop: "50px" }}>
                      <div>
                        <span className="section-label">ARCHIVE</span>
                        <h2>UPDATE HISTORY</h2>
                        <p>Previous Urban Reload announcements.</p>
                      </div>
                    </div>

                    {news.slice(1).map((article) => (
                      <NewsArticle key={article.id} article={article} />
                    ))}
                  </>
                )}
              </>
            )}
          </section>
        )}

        {/* ADMIN */}
        {page === "Admin" && (
          <section className="page-section">
            <span className="section-label">RESTRICTED AREA</span>

            <h1>
              ADMIN <span>PANEL</span>
            </h1>

            {!adminUser ? (
              <>
                <p>Sign in with your administrator or visitor account.</p>

                <form className="login-card" onSubmit={handleLogin}>
                  <h2>ACCOUNT LOGIN</h2>

                  <label htmlFor="admin-username">USERNAME</label>

                  <input
                    id="admin-username"
                    className="search-input"
                    placeholder="Enter username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    autoComplete="username"
                    required
                  />

                  <label htmlFor="admin-password">GITHUB TOKEN</label>

                  <input
                    id="admin-password"
                    className="search-input"
                    type="password"
                    placeholder="GitHub token (repo contents: read/write)"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  {loginError && (
                    <p role="alert" style={{ color: "#ff5555" }}>
                      {loginError}
                    </p>
                  )}

                  <button
                    className="btn-primary"
                    type="submit"
                    disabled={isLoggingIn}
                  >
                    {isLoggingIn ? "LOGGING IN..." : "LOGIN →"}
                  </button>

                  <small>
                    Need an account? Use the Account page to register.
                  </small>
                </form>
              </>
            ) : (
              <div className="login-card">
                <span className="section-label">AUTHENTICATED SESSION</span>

                <h2>WELCOME, {adminUser.username.toUpperCase()}</h2>

                <p>
                  Role: {adminUser.role.replace("_", " ").toUpperCase()}
                </p>

                <p>Session: {authToken ? "ACTIVE" : "INACTIVE"}</p>

                {adminUser.role === "visitor" ? (
                  <div className="category-card" style={{ marginTop: "20px" }}>
                    <h3>VISITOR ACCOUNT</h3>
                    <p>
                      You are signed in as a Visitor. You can access the
                      community wiki but cannot edit content.
                    </p>
                    <button
                      className="btn-secondary"
                      onClick={() => setPage("Home")}
                    >
                      RETURN TO WEBSITE
                    </button>
                  </div>
                ) : (
                  <>
                    <div style={{ marginTop: "24px" }}>
                      <h3>ADMIN DASHBOARD</h3>
                      <p>You are successfully signed in.</p>
                    </div>

                    <div className="category-card" style={{ marginTop: "20px" }}>
                      <h3>YOUR PERMISSIONS</h3>

                      {!permissions ? (
                        <p>Loading permissions...</p>
                      ) : (
                        <>
                          <p>
                            {permissions.manageAccounts ? "✓" : "✕"} Manage
                            accounts
                          </p>

                          <p>
                            {permissions.manageWebsite ? "✓" : "✕"} Manage
                            website
                          </p>

                          <p>
                            {permissions.editWeapons ? "✓" : "✕"} Edit weapons
                          </p>

                          <p>
                            {permissions.editTrading ? "✓" : "✕"} Edit trading
                          </p>

                          <p>
                            {permissions.manageNews ? "✓" : "✕"} Manage news
                          </p>

                          <p>
                            {permissions.manageVisitors ? "✓" : "✕"} Manage
                            visitors
                          </p>

                          <p>
                            {canEditAttachments ? "✓" : "✕"} Manage attachments
                          </p>
                        </>
                      )}
                    </div>

                    {/* ATTACHMENTS MANAGEMENT */}
                    {canEditAttachments && (
                      <div style={{ marginTop: "35px" }}>
                        <span className="section-label">
                          CONTENT MANAGEMENT
                        </span>

                        <h2>ATTACHMENTS MANAGEMENT</h2>

                        <p>
                          Add, edit and remove weapon attachments from
                          the database.
                        </p>

                        {attachmentMessage && (
                          <p role="status">{attachmentMessage}</p>
                        )}

                        <button
                          className="btn-secondary"
                          onClick={() => setPage("Attachments")}
                        >
                          OPEN ATTACHMENTS PAGE
                        </button>

                        <button
                          className="btn-secondary"
                          style={{ marginLeft: "10px" }}
                          onClick={loadAttachments}
                        >
                          REFRESH ATTACHMENTS
                        </button>

                        <p style={{ marginTop: "16px" }}>
                          Total attachments: {attachments.length}
                        </p>
                      </div>
                    )}

                    {/* VALUE LIST MANAGEMENT */}
                    {permissions?.editTrading && (
                      <div style={{ marginTop: "35px" }}>
                        <span className="section-label">
                          CONTENT MANAGEMENT
                        </span>

                        <h2>VALUE LIST MANAGEMENT</h2>

                        <p>
                          Add, edit and remove items and their Robux values.
                        </p>

                        {valueMessage && (
                          <p role="status">{valueMessage}</p>
                        )}

                        <div
                          className="category-card"
                          style={{ margin: "20px 0" }}
                        >
                          <h3>
                            {editingValueId !== null
                              ? "EDIT VALUE ITEM"
                              : "ADD VALUE ITEM"}
                          </h3>

                          <form onSubmit={handleSaveValue}>
                            <label htmlFor="value-name">ITEM NAME</label>

                            <input
                              id="value-name"
                              className="search-input"
                              placeholder="Example: RPG"
                              value={valueName}
                              onChange={(event) =>
                                setValueName(event.target.value)
                              }
                              maxLength={100}
                              required
                            />

                            <label htmlFor="value-quantity">
                              QUANTITY
                            </label>

                            <input
                              id="value-quantity"
                              className="search-input"
                              placeholder="Example: 1x or 5000x"
                              value={valueQuantity}
                              onChange={(event) =>
                                setValueQuantity(event.target.value)
                              }
                              maxLength={30}
                              required
                            />

                            <label htmlFor="value-robux">
                              VALUE IN ROBUX
                            </label>

                            <input
                              id="value-robux"
                              className="search-input"
                              type="number"
                              placeholder="Enter Robux value"
                              value={valueRobux}
                              onChange={(event) =>
                                setValueRobux(event.target.value)
                              }
                              min="0"
                              max="100000000"
                              step="1"
                              required
                            />

                            <div
                              style={{
                                display: "flex",
                                gap: "12px",
                                flexWrap: "wrap",
                                marginTop: "18px",
                              }}
                            >
                              <button
                                className="btn-primary"
                                type="submit"
                                disabled={isSavingValue}
                              >
                                {isSavingValue
                                  ? "SAVING..."
                                  : editingValueId !== null
                                    ? "SAVE CHANGES"
                                    : "ADD ITEM"}
                              </button>

                              {editingValueId !== null && (
                                <button
                                  className="btn-secondary"
                                  type="button"
                                  onClick={resetValueForm}
                                >
                                  CANCEL
                                </button>
                              )}
                            </div>
                          </form>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "12px",
                            flexWrap: "wrap",
                          }}
                        >
                          <h3>ALL VALUE ITEMS</h3>

                          <button
                            className="btn-secondary"
                            onClick={loadValueItems}
                          >
                            REFRESH VALUE LIST
                          </button>
                        </div>

                        {valueItemsLoading ? (
                          <p>Loading value items...</p>
                        ) : valueItems.length === 0 ? (
                          <p>No value items found.</p>
                        ) : (
                          <div style={{ marginTop: "18px" }}>
                            {valueItems.map((item) => (
                              <div
                                className="category-card"
                                key={item.id}
                                style={{ marginBottom: "12px" }}
                              >
                                <span className="section-label">
                                  {item.quantity_label}
                                </span>

                                <h3>{item.item_name}</h3>

                                <p>
                                  Value:{" "}
                                  <strong>
                                    {Number(
                                      item.value_robux
                                    ).toLocaleString()}{" "}
                                    ROBUX
                                  </strong>
                                </p>

                                <div
                                  style={{
                                    display: "flex",
                                    gap: "10px",
                                    flexWrap: "wrap",
                                    marginTop: "16px",
                                  }}
                                >
                                  <button
                                    className="btn-secondary"
                                    onClick={() => startEditingValue(item)}
                                  >
                                    EDIT
                                  </button>

                                  <button
                                    className="btn-primary"
                                    style={{ background: "#a52323" }}
                                    onClick={() => handleDeleteValue(item)}
                                  >
                                    DELETE
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* NEWS MANAGEMENT */}
                    {permissions?.manageNews && (
                      <div style={{ marginTop: "35px" }}>
                        <span className="section-label">
                          CONTENT MANAGEMENT
                        </span>

                        <h2>NEWS MANAGEMENT</h2>

                        <p>
                          Create, edit, publish and delete news articles.
                        </p>

                        {newsMessage && (
                          <p role="status" style={{ color: "#ff7777" }}>
                            {newsMessage}
                          </p>
                        )}

                        <div
                          className="category-card"
                          style={{ margin: "20px 0" }}
                        >
                          <h3>
                            {editingNewsId !== null
                              ? "EDIT NEWS ARTICLE"
                              : "CREATE NEWS ARTICLE"}
                          </h3>

                          <form onSubmit={handleSaveNews}>
                            <label htmlFor="news-title">TITLE</label>

                            <input
                              id="news-title"
                              className="search-input"
                              placeholder="Enter news title"
                              value={newsTitle}
                              onChange={(event) =>
                                setNewsTitle(event.target.value)
                              }
                              maxLength={150}
                              required
                            />

                            <label htmlFor="news-content">CONTENT</label>

                            <textarea
                              id="news-content"
                              className="search-input"
                              placeholder="Write your news article here..."
                              value={newsContent}
                              onChange={(event) =>
                                setNewsContent(event.target.value)
                              }
                              maxLength={12000}
                              rows={14}
                              style={{
                                resize: "vertical",
                                lineHeight: "1.7",
                              }}
                              required
                            />

                            <label htmlFor="news-status">
                              PUBLICATION STATUS
                            </label>

                            <select
                              id="news-status"
                              className="search-input"
                              value={newsStatus}
                              onChange={(event) =>
                                setNewsStatus(event.target.value)
                              }
                            >
                              <option value="draft">Draft</option>
                              <option value="published">Published</option>
                            </select>

                            <div
                              style={{
                                display: "flex",
                                gap: "12px",
                                flexWrap: "wrap",
                                marginTop: "18px",
                              }}
                            >
                              <button
                                className="btn-primary"
                                type="submit"
                                disabled={isSavingNews}
                              >
                                {isSavingNews
                                  ? "SAVING..."
                                  : editingNewsId !== null
                                    ? "SAVE CHANGES"
                                    : newsStatus === "published"
                                      ? "PUBLISH NEWS"
                                      : "SAVE DRAFT"}
                              </button>

                              {editingNewsId !== null && (
                                <button
                                  className="btn-secondary"
                                  type="button"
                                  onClick={resetNewsForm}
                                >
                                  CANCEL
                                </button>
                              )}
                            </div>
                          </form>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: "12px",
                            alignItems: "center",
                            flexWrap: "wrap",
                          }}
                        >
                          <h3>ALL NEWS ARTICLES</h3>

                          <button
                            className="btn-secondary"
                            onClick={() => loadAdminNews()}
                          >
                            REFRESH NEWS
                          </button>
                        </div>

                        {adminNews.length === 0 ? (
                          <p>No news articles found.</p>
                        ) : (
                          <div style={{ marginTop: "18px" }}>
                            {adminNews.map((article) => (
                              <div
                                key={article.id}
                                className="category-card"
                                style={{ marginBottom: "14px" }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    gap: "12px",
                                    flexWrap: "wrap",
                                  }}
                                >
                                  <span className="section-label">
                                    {article.status.toUpperCase()}
                                  </span>

                                  <span
                                    style={{
                                      fontSize: "12px",
                                      color: "#999",
                                    }}
                                  >
                                    ID: {article.id}
                                  </span>
                                </div>

                                <h3 style={{ marginTop: "12px" }}>
                                  {article.title}
                                </h3>

                                <p
                                  style={{
                                    whiteSpace: "pre-wrap",
                                    overflowWrap: "anywhere",
                                  }}
                                >
                                  {article.content.length > 250
                                    ? `${article.content.slice(0, 250)}...`
                                    : article.content}
                                </p>

                                <p
                                  style={{
                                    color: "#999",
                                    fontSize: "12px",
                                  }}
                                >
                                  Author: {article.author || "Unknown"}
                                </p>

                                <div
                                  style={{
                                    display: "flex",
                                    gap: "10px",
                                    flexWrap: "wrap",
                                    marginTop: "16px",
                                  }}
                                >
                                  <button
                                    className="btn-secondary"
                                    onClick={() => startEditingNews(article)}
                                  >
                                    EDIT
                                  </button>

                                  <button
                                    className="btn-primary"
                                    style={{ background: "#a52323" }}
                                    onClick={() => handleDeleteNews(article)}
                                  >
                                    DELETE
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* USER MANAGEMENT */}
                    {permissions?.manageAccounts && (
                      <div style={{ marginTop: "35px" }}>
                        <h3>ADMIN MANAGEMENT</h3>

                        <p>Registered administrator accounts:</p>

                        {adminMessage && (
                          <p role="alert" style={{ color: "#ff5555" }}>
                            {adminMessage}
                          </p>
                        )}

                        <div
                          className="category-card"
                          style={{ margin: "20px 0" }}
                        >
                          <h3>CREATE ACCOUNT</h3>

                          <p>Create a new administrator or editor account.</p>

                          <form onSubmit={handleCreateUser}>
                            <label htmlFor="new-username">USERNAME</label>

                            <input
                              id="new-username"
                              className="search-input"
                              placeholder="Enter username"
                              value={newUsername}
                              onChange={(event) =>
                                setNewUsername(event.target.value)
                              }
                              minLength={3}
                              maxLength={30}
                              pattern="[A-Za-z0-9_-]+"
                              required
                            />

                            <label htmlFor="new-password">PASSWORD</label>

                            <input
                              id="new-password"
                              className="search-input"
                              type="password"
                              placeholder="At least 12 characters"
                              value={newPassword}
                              onChange={(event) =>
                                setNewPassword(event.target.value)
                              }
                              minLength={12}
                              maxLength={200}
                              required
                            />

                            <label htmlFor="new-role">ACCOUNT ROLE</label>

                            <select
                              id="new-role"
                              className="search-input"
                              value={newRole}
                              onChange={(event) =>
                                setNewRole(event.target.value)
                              }
                            >
                              <option value="admin">Admin</option>
                              <option value="editor">Editor</option>
                            </select>

                            <button
                              className="btn-primary"
                              type="submit"
                              style={{ marginTop: "16px" }}
                            >
                              CREATE ACCOUNT
                            </button>
                          </form>
                        </div>

                        <button
                          className="btn-secondary"
                          onClick={() => loadUsers()}
                        >
                          REFRESH ADMINS
                        </button>

                        <div style={{ marginTop: "20px" }}>
                          {users.length === 0 ? (
                            <p>No users found.</p>
                          ) : (
                            users.map((user) => (
                              <div
                                key={user.id}
                                className="category-card"
                                style={{ marginBottom: "12px" }}
                              >
                                <h3>{user.username}</h3>
                                <p>Role: {user.role.toUpperCase()}</p>
                                <p>Created: {user.created_at}</p>

                                {user.role !== "super_admin" && (
                                  <div style={{ marginTop: "16px" }}>
                                    <label htmlFor={`role-${user.id}`}>
                                      CHANGE ROLE
                                    </label>

                                    <select
                                      id={`role-${user.id}`}
                                      className="search-input"
                                      value={user.role}
                                      disabled={isManagingUser}
                                      onChange={(event) =>
                                        handleChangeRole(
                                          user.id,
                                          event.target.value
                                        )
                                      }
                                    >
                                      <option value="visitor">Visitor</option>
                                      <option value="admin">Admin</option>
                                      <option value="editor">Editor</option>
                                    </select>

                                    <button
                                      className="btn-primary"
                                      type="button"
                                      disabled={isManagingUser}
                                      style={{
                                        marginTop: "12px",
                                        background: "#a52323",
                                      }}
                                      onClick={() => handleDeleteUser(user)}
                                    >
                                      DELETE ACCOUNT
                                    </button>
                                  </div>
                                )}

                                {user.role === "super_admin" && (
                                  <p
                                    style={{
                                      color: "#999",
                                      marginTop: "12px",
                                    }}
                                  >
                                    PROTECTED SUPER ADMIN ACCOUNT
                                  </p>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}

                    {/* VISITOR MANAGEMENT */}
                    {permissions?.manageVisitors && (
                      <div style={{ marginTop: "40px" }}>
                        <span className="section-label">
                          COMMUNITY MANAGEMENT
                        </span>

                        <h2>VISITOR MANAGEMENT</h2>

                        <p>View and manage registered visitor accounts.</p>

                        {visitorMessage && (
                          <p role="status">{visitorMessage}</p>
                        )}

                        <button
                          className="btn-secondary"
                          onClick={() => loadVisitors()}
                        >
                          REFRESH VISITORS
                        </button>

                        <div style={{ marginTop: "20px" }}>
                          {visitors.length === 0 ? (
                            <p>No visitors registered yet.</p>
                          ) : (
                            visitors.map((visitor) => (
                              <div
                                className="category-card"
                                key={visitor.id}
                                style={{ marginBottom: "12px" }}
                              >
                                <h3>{visitor.username}</h3>

                                <p>
                                  Email: {visitor.email || "Not available"}
                                </p>

                                <p>Role: {visitor.role.toUpperCase()}</p>

                                <p>Registered: {visitor.created_at}</p>

                                {permissions?.manageAccounts && (
                                  <>
                                    <label
                                      htmlFor={`visitor-role-${visitor.id}`}
                                    >
                                      CHANGE ROLE
                                    </label>

                                    <select
                                      id={`visitor-role-${visitor.id}`}
                                      className="search-input"
                                      value={visitor.role}
                                      disabled={isManagingUser}
                                      onChange={(event) =>
                                        handleVisitorRoleChange(
                                          visitor.id,
                                          event.target.value
                                        )
                                      }
                                    >
                                      <option value="visitor">Visitor</option>
                                      <option value="editor">Editor</option>
                                      <option value="admin">Admin</option>
                                    </select>
                                  </>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}

                <button
                  className="btn-primary"
                  onClick={handleLogout}
                  style={{ marginTop: "24px" }}
                >
                  LOG OUT
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      <footer>
        <div className="footer-brand">
          URBAN<span>RELOAD</span>
        </div>

        <p>INDEPENDENT COMMUNITY WIKI · CREATED BY FISHY</p>
        <span>© 2026 URBAN RELOAD WIKI</span>
      </footer>
    </div>
  );
}
