import { Card } from "@/components/ui/card";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import Login from "@/components/Registeration/Login";
import Register from "@/components/Registeration/Register";
import SuccessStories from "@/components/SuccessStories/SuccessStories";
import SubFooter from "@/components/SubFooter/SubFooter";
import HomePageRedirectCheck from "@/components/Redirect/HomePageRedirectCheck";


export default function Home() {


  return (
    <>
      <div className="flex flex-col mt-[-8rem]">
        {/* Hero Section */}
        <div
          className="w-full min-h-screen bg-cover bg-center relative flex flex-col"
          style={{
            backgroundImage:
              "url('https://media.istockphoto.com/id/1314780540/photo/indian-traditional-wedding-ceremony-photography.jpg?s=612x612&w=0&k=20&c=ZKDagbzO5WafZxlksbpzYJg46O9aJpINeTjZE3JQXHs=')",
          }}
        >
          <div className="absolute inset-0 bg-pink-500/15"></div>

          <div className="relative z-10 flex flex-col lg:flex-row items-center lg:items-start justify-around px-4 gap-8 mt-30 md:mt-40">
            <div className="text-white text-center lg:text-left lg:max-w-[60%]">
              <h1 className="text-2xl md:text-4xl lg:text-6xl font-extrabold leading-tight drop-shadow-md">
                Find Your Perfect Match
                <br />
                Where Love Begins
                <br />
                with a Click!
              </h1>
            </div>

            <div className="w-full max-w-md">
              <Card className="p-4 md:p-5 shadow-lg rounded-2xl bg-white/60 border border-pink-300 mx-auto">
                <Tabs defaultValue="signup">
                  <TabsList className="grid grid-cols-2 bg-pink-200 rounded m-auto w-full">
                    <TabsTrigger
                      value="login"
                      className="text-pink-700 font-medium data-[state=active]:bg-white data-[state=active]:border-b-2 data-[state=active]:border-pink-500"
                    >
                      Login
                    </TabsTrigger>
                    <TabsTrigger
                      value="signup"
                      className="text-pink-700 font-medium data-[state=active]:bg-white data-[state=active]:border-b-2 data-[state=active]:border-pink-500"
                    >
                      Register
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="login">
                    <Login />
                  </TabsContent>

                  <TabsContent value="signup">
                    <Register />
                  </TabsContent>
                </Tabs>
              </Card>
            </div>
          </div>
        </div>

        {/* Success Stories Section */}
        <section className="mt-5 md:p-10 bg-pink-50">
          <SuccessStories />
        </section>
      </div>

      <SubFooter />
        <HomePageRedirectCheck/>
    </>
  );
}
