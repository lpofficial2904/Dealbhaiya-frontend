import useWebsite from "../hooks/useWebsite";

export default function ToastNotification() {
  const { toast } = useWebsite();
  return toast ? (
    <div className={`toast ${toastNotificationClasses.appToast}`} role="status">
      {toast}
    </div>
  ) : null;
}

// Tailwind utilities used by this component.
const toastNotificationClasses = {
  appToast: `fixed bottom-[27px] left-[50%] [transform:translateX(-50%)] bg-[#103864] bg-none text-white
shadow-[0_8px_30px_#002c4433] py-3.5 px-[22px] rounded-[10px] text-[13px] z-[150]
max-w-[calc(100%_-_36px)] text-center
max-[721px]:bottom-[calc(82px_+_env(safe-area-inset-bottom,_0px))] max-[721px]:py-[13px]
max-[721px]:px-4.5 max-[721px]:text-[12px]`,
};
