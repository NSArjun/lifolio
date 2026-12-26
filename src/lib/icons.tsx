import {
  Activity, Apple, Baby, Bath, BedDouble, Bike, BookOpen, Brain, Briefcase, Brush, Calendar, Camera, Car, Carrot,
  Check, Cigarette, Cloud, Coffee, Coins, Dog, Droplet, Dumbbell, Feather, Flame, Flower2, Footprints, Gamepad2,
  Gauge, Gift, GlassWater, GraduationCap, Guitar, Hammer, Heart, House, Inbox, Languages, Laptop, Leaf, Lightbulb,
  ListChecks, Mail, MapPin, Moon, Mountain, Music, Notebook, Palette, PawPrint, Pen, PersonStanding, Phone,
  PiggyBank, Pill, Plane, Salad, ShoppingBag, Smartphone, Smile, Sparkle, Sprout, Star, Sun, Sunrise, Target,
  Tent, Timer, Trees, Trophy, Tv, Users, Utensils, Wallet, Waves, Weight, Wind, Wine, Zap,
  type LucideIcon,
} from "lucide-react";

/** Curated lucide icons available to habits/trackers (keeps the bundle small). */
export const ICONS: Record<string, LucideIcon> = {
  Activity, Apple, Baby, Bath, BedDouble, Bike, BookOpen, Brain, Briefcase, Brush, Calendar, Camera, Car, Carrot,
  Check, Cigarette, Cloud, Coffee, Coins, Dog, Droplet, Dumbbell, Feather, Flame, Flower2, Footprints, Gamepad2,
  Gauge, Gift, GlassWater, GraduationCap, Guitar, Hammer, Heart, House, Inbox, Languages, Laptop, Leaf, Lightbulb,
  ListChecks, Mail, MapPin, Moon, Mountain, Music, Notebook, Palette, PawPrint, Pen, PersonStanding, Phone,
  PiggyBank, Pill, Plane, Salad, ShoppingBag, Smartphone, Smile, Sparkle, Sprout, Star, Sun, Sunrise, Target,
  Tent, Timer, Trees, Trophy, Tv, Users, Utensils, Wallet, Waves, Weight, Wind, Wine, Zap,
};

export const ICON_NAMES = Object.keys(ICONS);

export const EMOJI_CHOICES = ["💧", "😴", "📚", "🏃", "🧘", "🥗", "💊", "🎨", "🎸", "✍️", "🌱", "☕️", "🍎", "🚲", "🧠", "💰", "🫶", "🌞", "🌙", "🐾"];

/** Render an IconRef: a lucide name or an emoji. */
export function AppIcon({ icon, size = 18, className, strokeWidth = 2.25 }: { icon: string; size?: number; className?: string; strokeWidth?: number }) {
  const Cmp = ICONS[icon];
  if (Cmp) return <Cmp size={size} className={className} strokeWidth={strokeWidth} aria-hidden />;
  return (
    <span aria-hidden className={className} style={{ fontSize: size * 0.95, lineHeight: 1, width: size, display: "inline-block", textAlign: "center" }}>
      {icon}
    </span>
  );
}
