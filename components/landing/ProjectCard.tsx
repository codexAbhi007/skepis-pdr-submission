import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Image from "next/image"

export default function ProjectCard() {
  return (
    <Card className="w-[320px] bg-card">
      <CardContent className="p-4 space-y-4">
        <Image
          src="/web-dev-track.png"
          className="rounded-lg"
          alt="Web Dev Track"
        />

        <div>
          <h3 className="font-semibold text-lg">Web Dev</h3>
          <p className="text-sm text-muted-foreground">
            Learn MERN stack while doing fun projects
          </p>
        </div>

        <Button className="w-full bg-purple-600 hover:bg-purple-700">
          Visit Track
        </Button>
      </CardContent>
    </Card>
  )
}
