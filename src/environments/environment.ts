export const environment = {
  production: true,
  apiBaseUrl: 'http://localhost:3000/api',
  apiPaths: {
    auth: {
      register: '/auth/register',
      login: '/auth/login',
      me: '/auth/me'
    },
    jobs: {
      base: '/jobs',
      byId: (jobId: string) => `/jobs/${jobId}`,
      apply: (jobId: string) => `/jobs/${jobId}/apply`
    },
    applications: {
      my: '/applications/my'
    }
  }
};
