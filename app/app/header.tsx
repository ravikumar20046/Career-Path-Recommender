import { CircleUser, LogOut } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

export default function Header() {
  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/" });
  };
  const { data: session } = useSession();
  return (
    <header className="w-full bg-[#0277B5] px-5 py-2 flex justify-between items-center text-white">
      <div className="flex items-center">
        <Link href="/app/profile">
          <h1 className="text-white text-3xl font-bold">
            Career Path Recommender
            <span className="font-extrabold text-gray-800 px-1 ml-1 bg-white rounded-lg">
              AI
            </span>
          </h1>
        </Link>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Avatar>
            <AvatarImage src="https://img.freepik.com/premium-vector/avatar-profile-icon-flat-style-male-user-profile-vector-illustration-isolated-background-man-profile-sign-business-concept_157943-38764.jpg?w=1380" />
            <AvatarFallback>DM</AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="mr-5 min-w-[200px]">
          <DropdownMenuLabel>
            My Account ({session?.user?.email})
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <Link href="/app/profile">
            <DropdownMenuItem>
              <CircleUser />
              Proile
            </DropdownMenuItem>
          </Link>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleSignOut}>
            <LogOut />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
