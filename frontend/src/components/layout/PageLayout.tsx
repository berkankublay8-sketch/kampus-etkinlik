import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Header, { type HeaderContent } from "./Header";
import Navigation from "./Navigation";

function PageLayout({ children, header }: { children?: ReactNode; header?: HeaderContent }) {
  return (
    <>
      <Header content={header} />
      <Navigation />
      <main>{children ?? <Outlet />}</main>
      <Footer />
    </>
  );
}

export default PageLayout;
