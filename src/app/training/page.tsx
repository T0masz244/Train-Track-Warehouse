'use client';
import { Header } from '@/components/warehouse-wizard/header';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Home, Video, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { TRAINING_VIDEOS } from '@/lib/data';
import { usePathname, useRouter } from 'next/navigation';

export default function TrainingVideosPage() {
  const videos = TRAINING_VIDEOS;
  const router = useRouter();
  const pathname = usePathname();
  const activeTab = pathname === '/training' ? 'training' : 'dashboard';

  const handleTabChange = (value: string) => {
    if (value === 'training') {
      router.push('/training');
    } else {
      router.push('/');
    }
  };


  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto p-4 md:p-8">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="dashboard" asChild>
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Dashboard
              </Link>
            </TabsTrigger>
            <TabsTrigger value="training" asChild>
              <Link href="/training">
                <Video className="mr-2 h-4 w-4" />
                Training Videos
              </Link>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="training">
            <h1 className="text-3xl font-bold mb-6">Training Videos</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {videos.map((video) => (
                <div key={video.id} className="rounded-lg overflow-hidden shadow-lg">
                  <div className="aspect-video">
                    <iframe
                      width="100%"
                      height="100%"
                      src={`https://www.youtube.com/embed/${video.id}`}
                      title={video.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                  <div className="p-4 bg-card flex justify-between items-center">
                    <h3 className="font-semibold text-lg">{video.title}</h3>
                    <a
                      href={`https://www.youtube.com/watch?v=${video.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm inline-flex items-center text-muted-foreground hover:text-primary transition-colors"
                      title="Open on YouTube"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </>
  );
}
