import { startTransition, useCallback, useEffect, useState } from "react";
import { api, navigate } from "../lib";
import useToast from "./useToast";

const savedStorageKey = "dealbhaiya-saved";

function readSavedProperties() {
  try {
    const value = JSON.parse(localStorage.getItem(savedStorageKey) || "[]");
    return Array.isArray(value)
      ? value.filter((id) => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export default function useMarketplace(initialData) {
  const [properties, setProperties] = useState(initialData?.properties || []);
  const [user, setUser] = useState(null);
  const [saved, setSaved] = useState([]);
  const [connection, setConnection] = useState(
    initialData ? "online" : "loading",
  );
  const [revision, setRevision] = useState(0);
  const [modal, setModal] = useState(null);
  const { toast, notify } = useToast();

  const closeModal = useCallback(() => setModal(null), []);
  const refresh = useCallback(
    () =>
      api("/properties")
        .then((data) => {
          setProperties(data.properties);
          setConnection("online");
          setRevision((value) => value + 1);
        })
        .catch(() => {
          setProperties([]);
          setConnection("offline");
        }),
    [],
  );

  useEffect(() => {
    startTransition(() => setSaved(readSavedProperties()));
    refresh();
    api("/auth/me")
      .then((data) => {
        setUser(data.user);
        if (data.user) setSaved(data.user.saved || []);
      })
      .catch(() => {});
  }, [refresh]);

  useEffect(() => {
    const update = () => {
      if (!document.hidden) refresh();
    };
    window.addEventListener("focus", update);
    window.addEventListener("dealbhaiya-data-updated", update);
    const timer = setInterval(update, 30000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", update);
      window.removeEventListener("dealbhaiya-data-updated", update);
    };
  }, [refresh]);

  async function saveProperty(id) {
    const next = saved.includes(id)
      ? saved.filter((savedId) => savedId !== id)
      : [...saved, id];

    try {
      if (user) {
        await api("/saved", {
          method: "PUT",
          body: JSON.stringify({ saved: next }),
        });
      }
      localStorage.setItem(savedStorageKey, JSON.stringify(next));
      setSaved(next);
      notify(
        next.includes(id)
          ? "Property saved to your shortlist."
          : "Property removed from saved.",
      );
    } catch (error) {
      notify(error.message);
    }
  }

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
      setUser(null);
      setSaved([]);
      localStorage.removeItem(savedStorageKey);
      notify("You have been logged out.");
      navigate("/");
    } catch (error) {
      notify(error.message);
    }
  }

  function authenticated(account) {
    setUser(account);
    const merged = user
      ? account.saved || []
      : [...new Set([...saved, ...(account.saved || [])])];
    setSaved(merged);
    try {
      localStorage.setItem(savedStorageKey, JSON.stringify(merged));
    } catch {
      /* Account access must work even when browser storage is disabled. */
    }
    api("/saved", {
      method: "PUT",
      body: JSON.stringify({ saved: merged }),
    }).catch(() => {});

    setModal(
      modal?.next === "post" || modal?.type === "post"
        ? { type: "post" }
        : modal?.next === "enquiry"
          ? {
              type: "enquiry",
              property: modal.property,
              planName: modal.planName,
              enquiryKind: modal.enquiryKind,
            }
          : modal?.next === "offer"
            ? { type: "offer", property: modal.property }
            : null,
    );
    notify(`Welcome, ${account.name.split(" ")[0]}!`);
  }

  function openAuth(accountType) {
    setModal({
      type: "auth",
      accountType: typeof accountType === "string" ? accountType : undefined,
    });
  }

  async function postProperty() {
    try {
      const { user: account } = await api("/auth/me");
      setUser(account);
      setModal(
        account
          ? { type: "post" }
          : { type: "auth", next: "post", accountType: "owner" },
      );
    } catch (error) {
      notify(error.message);
    }
  }

  function editProperty(property) {
    setModal({ type: "post", property });
  }

  function enquireProperty(property, planName, enquiryKind = "enquiry") {
    setModal(
      user
        ? { type: "enquiry", property, planName, enquiryKind }
        : {
            type: "auth",
            next: "enquiry",
            property,
            planName,
            enquiryKind,
            accountType: "buyer",
          },
    );
  }

  function openService(type) {
    setModal({ type });
  }
  function proposeProperty(property) {
    setModal(
      user
        ? { type: "offer", property }
        : { type: "auth", next: "offer", property, accountType: "buyer" },
    );
  }

  function propertySaved(property) {
    const newListing = !modal?.property;
    const published = property.publicationStatus === "published";
    closeModal();
    refresh();
    navigate(newListing && published ? `/property/${property.id}` : "/account");
    notify(
      property.publicationStatus === "draft"
        ? "Your listing is saved and awaiting review."
        : "Your property has been saved successfully.",
    );
  }

  function enquirySent() {
    closeModal();
    notify("Enquiry sent. You can view it in your account.");
  }

  return {
    profileUpdated: (account) => {
      setUser(account);
      refresh();
      notify("Public profile saved.");
    },
    properties,
    user,
    saved,
    connection,
    revision,
    modal,
    toast,
    refresh,
    notify,
    closeModal,
    openAuth,
    postProperty,
    editProperty,
    enquireProperty,
    proposeProperty,
    openService,
    saveProperty,
    logout,
    authenticated,
    propertySaved,
    enquirySent,
  };
}
