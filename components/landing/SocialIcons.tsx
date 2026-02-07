import { Github, Linkedin, Instagram } from "lucide-react";

export default function SocialIcons() {
  return (
    <div className="flex gap-4">
      <Github className="h-5 w-5 md:h-6 md:w-6 opacity-60 hover:opacity-100 cursor-pointer hover:text-accent" />
      <Linkedin className="h-5 w-5 md:h-6 md:w-6 opacity-60 hover:opacity-100 cursor-pointer hover:text-accent" />
      <Instagram className="h-5 w-5 md:h-6 md:w-6 opacity-60 hover:opacity-100 cursor-pointer hover:text-accent" />
    </div>
  );
}
