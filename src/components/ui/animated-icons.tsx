"use client";

import React from "react";
import {
  Heart,
  ShoppingCart,
  ShoppingBag,
  User,
  Truck,
  Bell,
  Sparkles,
  Package,
  ShieldCheck,
  Tag,
  Gift,
  Search,
  LayoutDashboard,
  Clock,
  Settings,
  FolderTree,
  Flower2,
  List,
  Megaphone,
  FileText,
  BookOpen,
  Image as ImageIcon,
  Mail,
  CheckCircle2,
  LucideProps,
} from "lucide-react";

interface AnimatedIconProps extends LucideProps {
  className?: string;
}

export function AnimatedHeart({ className = "", ...props }: AnimatedIconProps) {
  return <Heart className={`anim-heart transition-colors ${className}`} {...props} />;
}

export function AnimatedCart({ className = "", ...props }: AnimatedIconProps) {
  return <ShoppingCart className={`anim-cart transition-colors ${className}`} {...props} />;
}

export function AnimatedBag({ className = "", ...props }: AnimatedIconProps) {
  return <ShoppingBag className={`anim-cart transition-colors ${className}`} {...props} />;
}

export function AnimatedUser({ className = "", ...props }: AnimatedIconProps) {
  return <User className={`anim-pop transition-colors ${className}`} {...props} />;
}

export function AnimatedTruck({ className = "", ...props }: AnimatedIconProps) {
  return <Truck className={`anim-truck transition-colors ${className}`} {...props} />;
}

export function AnimatedBell({ className = "", ...props }: AnimatedIconProps) {
  return <Bell className={`anim-bell transition-colors ${className}`} {...props} />;
}

export function AnimatedSparkles({ className = "", ...props }: AnimatedIconProps) {
  return <Sparkles className={`anim-spin transition-colors ${className}`} {...props} />;
}

export function AnimatedPackage({ className = "", ...props }: AnimatedIconProps) {
  return <Package className={`anim-pop transition-colors ${className}`} {...props} />;
}

export function AnimatedShield({ className = "", ...props }: AnimatedIconProps) {
  return <ShieldCheck className={`anim-pop transition-colors ${className}`} {...props} />;
}

export function AnimatedTag({ className = "", ...props }: AnimatedIconProps) {
  return <Tag className={`anim-pop transition-colors ${className}`} {...props} />;
}

export function AnimatedGift({ className = "", ...props }: AnimatedIconProps) {
  return <Gift className={`anim-cart transition-colors ${className}`} {...props} />;
}

export function AnimatedSearch({ className = "", ...props }: AnimatedIconProps) {
  return <Search className={`anim-pop transition-colors ${className}`} {...props} />;
}

export function AnimatedDashboard({ className = "", ...props }: AnimatedIconProps) {
  return <LayoutDashboard className={`anim-pop transition-colors ${className}`} {...props} />;
}

export function AnimatedClock({ className = "", ...props }: AnimatedIconProps) {
  return <Clock className={`anim-spin transition-colors ${className}`} {...props} />;
}

export function AnimatedSettings({ className = "", ...props }: AnimatedIconProps) {
  return <Settings className={`anim-spin transition-colors ${className}`} {...props} />;
}

export function AnimatedFolder({ className = "", ...props }: AnimatedIconProps) {
  return <FolderTree className={`anim-pop transition-colors ${className}`} {...props} />;
}

export function AnimatedFlower({ className = "", ...props }: AnimatedIconProps) {
  return <Flower2 className={`anim-spin transition-colors ${className}`} {...props} />;
}

export function AnimatedList({ className = "", ...props }: AnimatedIconProps) {
  return <List className={`anim-pop transition-colors ${className}`} {...props} />;
}

export function AnimatedMegaphone({ className = "", ...props }: AnimatedIconProps) {
  return <Megaphone className={`anim-bell transition-colors ${className}`} {...props} />;
}

export function AnimatedFileText({ className = "", ...props }: AnimatedIconProps) {
  return <FileText className={`anim-pop transition-colors ${className}`} {...props} />;
}

export function AnimatedBook({ className = "", ...props }: AnimatedIconProps) {
  return <BookOpen className={`anim-pop transition-colors ${className}`} {...props} />;
}

export function AnimatedImage({ className = "", ...props }: AnimatedIconProps) {
  return <ImageIcon className={`anim-pop transition-colors ${className}`} {...props} />;
}

export function AnimatedMail({ className = "", ...props }: AnimatedIconProps) {
  return <Mail className={`anim-pop transition-colors ${className}`} {...props} />;
}

export function AnimatedCheckCircle({ className = "", ...props }: AnimatedIconProps) {
  return <CheckCircle2 className={`anim-pop text-emerald-600 ${className}`} {...props} />;
}
