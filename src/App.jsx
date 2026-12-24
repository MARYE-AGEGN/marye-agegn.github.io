import React, { useState, useEffect } from 'react';
import { siteData } from './data/siteData';
import { Navbar, Footer, GlobalSearch, CollaborationModal, ChatAssistant } from './components';
import {
  Home,
  About,
  Services,
  Research,
  Projects,
  Experience,
  Education,
  Publications,
  Skills,
  Contact,
  Blog,
  Documents,
  Media,
  Webinars,
  Vision,
  Reviews,
} from './sections';
import { AdminDashboard } from './pages/admin/AdminDashboard';

export function App() {
  const { home, personal, about, research, projects, experience, education, publications, skills, contact } = siteData;
  const [currentHash, setCurrentHash] = useState(() => (typeof window !== 'undefined' ? window.location.hash.replace(/^#+/, '') : ''));
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCollabOpen, setIsCollabOpen] = useState(false);
  const [collabContext, setCollabContext] = useState({
    requestType: 'Professional service',
    service: null,
    project: null,
  });

  useEffect(() => {
    function handleHashChange() {
      const hash = window.location.hash.replace(/^#+/, '');
      setCurrentHash(hash);
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const routeName = currentHash.split('?')[0].split('&')[0].replace(/^\//, '');
  const isAdminRoute = routeName === 'admin' || currentHash.includes('type=recovery');

  const handleOpenGeneralContact = (category = 'General inquiry') => {
    setCollabContext({
      requestType: category,
      service: null,
      project: null,
    });
    setIsCollabOpen(true);
  };

  const handleOpenServiceRequest = (serviceTitle) => {
    setCollabContext({
      requestType: 'Professional service',
      service: serviceTitle,
      project: null,
    });
    setIsCollabOpen(true);
  };

  const handleOpenResearchCollaboration = (requestType, projectTitle) => {
    setCollabContext({
      requestType: requestType || 'Academic research collaboration',
      service: null,
      project: projectTitle,
    });
    setIsCollabOpen(true);
  };

  const handleOpenBhnApplication = () => {
    setCollabContext({
      requestType: 'BHN membership',
      service: null,
      project: null,
    });
    setIsCollabOpen(true);
  };

  return (
    <div className="app-wrapper">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {/* Global Application Navigation Bar (Public Views Only) */}
      {!isAdminRoute && (
        <Navbar
          navigation={siteData.navigation}
          personal={personal}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenCollaboration={() => handleOpenGeneralContact('General inquiry')}
          currentRoute={currentHash}
        />
      )}

      {/* Main View: Dedicated Full-Screen Admin Portal or Public Portfolio */}
      {isAdminRoute ? (
        <div id="main-content" className="admin-viewport-wrapper">
          <AdminDashboard />
        </div>
      ) : (
        <main id="main-content" className="main-content">
          <Home
            home={home}
            personal={personal}
            onOpenContact={() => handleOpenGeneralContact('General inquiry')}
          />
          <About about={about} />
          <Experience experience={experience} />
          <Services onSelectService={handleOpenServiceRequest} />
          <Research onSelectCollaboration={handleOpenResearchCollaboration} />
          <Projects projects={projects} onDiscussProject={(title) => handleOpenResearchCollaboration('Medical technology project', title)} />
          <Education education={education} />
          <Publications publications={publications} />
          <Skills skills={skills} />
          <Documents />
          <Blog />
          <Webinars />
          <Media />
          <Vision onOpenBhnApplication={handleOpenBhnApplication} />
          <Reviews />
          <Contact contact={contact} onOpenCollaboration={handleOpenGeneralContact} />
        </main>
      )}

      {/* Global Application Footer (Public Views Only) */}
      {!isAdminRoute && <Footer personal={personal} contact={contact} />}

      {/* Floating Controlled Knowledge Assistant (Public Views Only) */}
      {!isAdminRoute && (
        <ChatAssistant
          onOpenCollaboration={handleOpenGeneralContact}
          onOpenServiceRequest={handleOpenServiceRequest}
          onOpenBhnApplication={handleOpenBhnApplication}
        />
      )}

      {/* Global Modals */}
      <GlobalSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <CollaborationModal
        isOpen={isCollabOpen}
        onClose={() => setIsCollabOpen(false)}
        initialRequestType={collabContext.requestType}
        initialService={collabContext.service}
        initialProject={collabContext.project}
      />
    </div>
  );
}

export default App;
