import API from '../apis'; // Utiliser votre API existant

const authService = {
  // Login connected with strapi
  login: async (identifier, password) => {
    try {
      console.log('Attempting Strapi login with:', identifier);
      
      const response = await API.login(identifier, password); // Utiliser votre API.login existant

      console.log('Strapi login SUCCESS - Full response:', response);

      const { jwt, user } = response;

      if (!jwt || !user) {
        console.error('Missing jwt or user in response:', response);
        throw new Error('Invalid response from server');
      }

      // Get user role
      const role = determineRoleFromEmail(identifier);
      console.log('Determined role:', role);

      const userData = {
        id: user.id,
        email: user.email,
        name: user.username || user.email,
        role: role,
        strapiUser: user,
      };

      localStorage.setItem('ivvUser', JSON.stringify(userData));
      console.log('User data stored:', userData);

      return { success: true, user: userData };
    } catch (error) {
      console.error('Strapi login error:', error);
      
      return {
        success: false,
        error: typeof error === 'string' ? error : (error.response?.data?.error?.message || error.message || 'Login failed. Please check your credentials.'),
      };
    }
  },

  logout: () => {
    localStorage.removeItem('ivvUser');
    API.logout(); // Utiliser votre API.logout existant
  },

  // Get current user from strapi
  getCurrentUser: async () => {
    try {
      const response = await API.getCurrentUser(); // Utiliser votre API existant
      return { success: true, user: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('jwt') || !!localStorage.getItem('ivvUser');
  },
};

const determineRoleFromEmail = (email) => {
  const emailLower = email.toLowerCase();
  
  // Admin users
  if (emailLower.includes('admin') || emailLower.includes('@ets.gov')) {
    return 'admin';
  }
  
  // Vendor users
  if (emailLower.includes('vendor') || emailLower.includes('@techassure')) {
    return 'vendor';
  }
  
  // Default to vendor for authenticated users
  return 'vendor';
};

export default authService;