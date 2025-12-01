import { FC, use } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { CircleUser, LayoutDashboard } from "lucide-react";

const Sidebar: FC = () => {
  // Get the current path to determine the active link
  const currentPath = usePathname();

  const menuItems = [
    {
      name: "Profile Data",
      path: `/app/profile`,
      icon: <CircleUser size={20} />,
    },
    {
      name: "Linkedin Analysis",
      path: `/app/linkedin`,
      icon: <LayoutDashboard size={20} />
    },
  ];

  return (
    <div id="settings-sidebar">
      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => (
          <Link
            key={item.name}
            href={item.path}
            className={`${
              currentPath === item.path
                ? "bg-[#0277B5] text-white hover:bg-[#0277B5]"
                : "text-black hover:bg-[#e4e4e4] hover:text-black"
            } flex px-4 h-[48px] items-center rounded-lg transition-all duration-200 space-x-2`}
          >
            <span>{item.icon}</span>
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
