export interface Slide {
  id: number;
  src: string;
  href: string;
  type: 'image' | 'video';
}

export interface Project {
  id: string;
  name: string;
  createdAt: number;
  slides: Slide[];
}
