import { lazy } from 'react'

const loadAdminProjects = () =>
  import('./Projects').then((module) => ({ default: module.AdminProjects }))

const loadAdminProjectForm = () =>
  import('./ProjectForm').then((module) => ({ default: module.AdminProjectForm }))

const loadAdminSkills = () =>
  import('./Skills').then((module) => ({ default: module.AdminSkills }))

const loadAdminSettings = () =>
  import('./Settings').then((module) => ({ default: module.AdminSettings }))

export const AdminProjectsRoute = lazy(loadAdminProjects)
export const AdminProjectFormRoute = lazy(loadAdminProjectForm)
export const AdminSkillsRoute = lazy(loadAdminSkills)
export const AdminSettingsRoute = lazy(loadAdminSettings)

export function preloadAdminRoutes() {
  return Promise.allSettled([
    loadAdminProjects(),
    loadAdminProjectForm(),
    loadAdminSkills(),
    loadAdminSettings(),
  ])
}
