import { projects } from './projects.js?v=20261203-knight-dialogue';
import { query } from './dom-utils.js?v=20261203-knight-dialogue';
import { renderProjectCards } from './project-renderer.js?v=20261203-knight-dialogue';
import { initHomeInteractions } from './home-interactions.js?v=20261203-knight-dialogue';
import { initNavigation } from './navigation.js?v=20261203-knight-dialogue';

const validProjects = projects.filter(
  (project) => /^[a-z0-9-]+$/.test(project.id) && project.id !== 'portfolio',
);

renderProjectCards(validProjects, query('#additional-projects'));
initHomeInteractions();
initNavigation(validProjects);
