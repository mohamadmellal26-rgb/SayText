import React, { useState } from 'react';
import {
  Home,
  LayoutGrid,
  Plus,
  Clapperboard,
  Workflow,
  MessageSquarePlus,
  Scan,
  Folder,
  AudioWaveform,
  Mic,
  Sparkles,
  Image,
  Focus,
  UserCheck,
  Music,
  FileAudio,
  Languages,
  BookAudio,
} from 'lucide-react';
import './Sidebar.css';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  hasAddButton?: boolean;
  disabled?: boolean;
}

const mainNavItems: NavItem[] = [
  { id: 'home', label: 'Home', icon: <Home size={18} /> },
  { id: 'voices', label: 'Voices', icon: <LayoutGrid size={18} />, hasAddButton: true },
  { id: 'studio', label: 'Studio', icon: <Clapperboard size={18} /> },
  { id: 'flows', label: 'Flows', icon: <Workflow size={18} /> },
  { id: 'producer', label: 'Producer', icon: <MessageSquarePlus size={18} /> },
  { id: 'apps', label: 'Apps', icon: <Scan size={18} /> },
  { id: 'assets', label: 'Assets', icon: <Folder size={18} /> },
];

const pinnedNavItems: NavItem[] = [
  { id: 'tts', label: 'Text to Speech', icon: <AudioWaveform size={18} /> },
  { id: 'voice-creation', label: 'Voice Creation', icon: <Mic size={18} /> },
  { id: 'sfx', label: 'Sound Effects', icon: <Sparkles size={18} /> },
  { id: 'image-video', label: 'Image & Video', icon: <Image size={18} /> },
  { id: 'voice-isolator', label: 'Voice Isolator', icon: <Focus size={18} /> },
  { id: 'voice-changer', label: 'Voice Changer', icon: <UserCheck size={18} /> },
  { id: 'music', label: 'Music', icon: <Music size={18} /> },
  { id: 'stt', label: 'Speech to Text', icon: <FileAudio size={18} /> },
  { id: 'dubbing', label: 'Dubbing', icon: <Languages size={18} /> },
  { id: 'audiobooks', label: 'Audiobooks', icon: <BookAudio size={18} />, disabled: true },
];

export const Sidebar: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('voices');

  const handleAddClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    console.log(`Add action triggered for: ${id}`);
  };

  return (
    <aside className="sidebar">
      {/* الشعار */}
      <div className="sidebar-logo">
      SayText
      </div>

      {/* منطقة القوائم القابلة للتمرير */}
      <div className="sidebar-scrollable">
        <nav className="sidebar-nav">
          {mainNavItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeId === item.id ? 'active' : ''}`}
              onClick={() => !item.disabled && setActiveId(item.id)}
              disabled={item.disabled}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              {item.hasAddButton && (
                <span
                  className="nav-add-btn"
                  onClick={(e) => handleAddClick(e, item.id)}
                  role="button"
                  aria-label={`Add ${item.label}`}
                >
                  <Plus size={16} />
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-section-title">Pinned</div>

        <nav className="sidebar-nav">
          {pinnedNavItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeId === item.id ? 'active' : ''} ${
                item.disabled ? 'disabled' : ''
              }`}
              onClick={() => !item.disabled && setActiveId(item.id)}
              disabled={item.disabled}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* القسم السفلي (مبدل مساحة العمل) */}
      <div className="sidebar-footer">
        <div className="workspace-info">
          <div className="workspace-avatar" />
          <span className="workspace-name">SayText Creative</span>
        </div>
        <button className="switch-btn">Switch</button>
      </div>
    </aside>
  );
};

export default Sidebar;