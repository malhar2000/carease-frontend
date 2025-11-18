// MUI Imports
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";

// Third-party Imports
import "react-perfect-scrollbar/dist/css/styles.css";

// Type Imports
import type { ChildrenType } from "@core/types";

// Component Imports
import ToastProvider from "@/components/ToastProvider";

// Util Imports
import { getSystemMode } from "@core/utils/serverHelpers";

// Style Imports
import "@/app/globals.css";

// Generated Icon CSS Imports
import "@assets/iconify-icons/generated-icons.css";

export const metadata = {
  title: "AutoBudd",
  description:
    "AutoBudd - Your one stop solution for all your car service needs.",
};

const RootLayout = async (props: ChildrenType) => {
  const { children } = props;

  // Vars

  const systemMode = await getSystemMode();
  const direction = "ltr";

  return (
    <html id="__next" lang="en" dir={direction} suppressHydrationWarning>
      <body className="flex is-full min-bs-full flex-auto flex-col">
        <InitColorSchemeScript attribute="data" defaultMode={systemMode} />
        <ToastProvider />
        {children}
      </body>
    </html>
  );
};

export default RootLayout;
