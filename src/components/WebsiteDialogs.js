import useWebsite from "../hooks/useWebsite";
import Modal from "./Modal";
import AuthenticationForm from "./AuthenticationForm";
import PropertyListingForm from "./PropertyListingForm";
import PropertyEnquiryForm from "./PropertyEnquiryForm";
import HomeLoanCalculator from "./HomeLoanCalculator";
import { PropertyOfferForm } from "./PropertyOffers";

export default function WebsiteDialogs() {
  const app = useWebsite();
  const { modal } = app;
  if (!modal) return null;
  const needsPostAuth = modal.type === "post" && !app.user;
  const posting = modal.next === "post" || modal.type === "post";

  let title;
  let content;

  switch (needsPostAuth ? "auth" : modal.type) {
    case "offer":
      title = "Make a property proposal";
      content = <PropertyOfferForm property={modal.property} />;
      break;
    case "auth":
      title = posting
        ? "Sign up or log in to post a property"
        : "Log in or create an account";
      content = (
        <AuthenticationForm
          key={modal.accountType || "choose"}
          initialAccountType={
            modal.accountType || (needsPostAuth ? "owner" : undefined)
          }
          initialMode={posting ? "register" : "login"}
          onSuccess={app.authenticated}
        />
      );
      break;
    case "post":
      title = modal.property
        ? "Edit your property"
        : "List your property for free";
      content = (
        <PropertyListingForm
          existing={modal.property}
          onSuccess={app.propertySaved}
        />
      );
      break;
    case "emi":
      title = "Plan your home loan";
      content = <HomeLoanCalculator />;
      break;
    case "enquiry":
      title =
        modal.enquiryKind === "visit"
          ? "Request a site visit"
          : "Connect with the owner";
      content = (
        <PropertyEnquiryForm
          property={modal.property}
          planName={modal.planName}
          initialKind={modal.enquiryKind}
          user={app.user}
          onSuccess={app.enquirySent}
        />
      );
      break;
    default:
      return null;
  }

  return (
    <Modal
      title={title}
      onClose={app.closeModal}
      wide={modal.type === "post" && !needsPostAuth}
    >
      {content}
    </Modal>
  );
}
