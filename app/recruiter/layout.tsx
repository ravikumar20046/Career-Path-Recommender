"use client";
import React from "react";
import { useSession } from "next-auth/react";
import { redirect, useRouter } from "next/navigation";
import Header from "../app/header";
import Sidebar from "./sidebar";
import { Button } from "@/components/ui/button";
import { Undo2 } from "lucide-react";

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { data } = useSession();
  const router = useRouter();

  if (!data) {
    redirect("/signin");
  }

  // if (data?.user?.role === "candidate") {
  //   redirect("/app");
  // }
  return data?.user?.email === "demo@gmail.com" ? (
    <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="max-w-md p-8 bg-white rounded-lg shadow-md text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Access Restricted
        </h2>
        <p className="text-gray-600 mb-6">
          This section is for recruiters only. You don't have access to this
          page.
        </p>
        <Button
          onClick={() => router.push("app")}
          className="transition-all hover:scale-105"
        >
          <Undo2 />
          Take me home
        </Button>
      </div>
    </div>
  ) : (
    <div className="h-screen overflow-clip">
      <Header />
      <div className="flex h-screen overflow-clip">
        <div className="pt-3 px-4 border-r border-[#e4e4e4] min-w-[250px] min-h-[90vh]">
          <Sidebar />
        </div>
        <div className="w-full pt-3 px-4 pb-20 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export default AppLayout;
