const sharedVideoNotice = "If you'd like to share your video testimonies, please send them to Bro. Augustine WhatsApp number: +918309655233";

export default {
  meta: {
    title: "Testimonies & Stories | YBH Ministries",
    description: "Read inspiring testimonies and stories of transformation from the YBH Ministries community. Discover how faith has changed lives."
  },
  title: "Stories of Transformation",
  subtitle: "Hear how God is transforming lives through worship",
  intro: "These are real stories from real people whose lives have been touched and transformed by the power of worship and the grace of God.",
  readMore: "Read Full Story",
  shareStory: "Share Your Story",

  testimoniesHeading: "Testimonials",
  videosHeading: "Videos",
  relatedVideos: "Video Testimonies",
  submitTestimonyHeading: "Share Your Testimony",

  typeTabs: {
    text: "Text Testimonies",
    video: "Video Testimonies"
  },

  filters: {
    category: "Category",
    allCategories: "All Testimonies",
    total: "Total",
    name: "Name",
    namePlaceholder: "Search name...",
    searchPlaceholder: "Search testimonies by name, keyword, or location...",
    filtersButton: "Filters",
    advancedFilters: "Advanced Filters",
    dateRange: "Date Range",
    dateRanges: {
      allTime: "All Time",
      last7Days: "Last 7 Days",
      last30Days: "Last 30 Days",
      last3Months: "Last 3 Months"
    },
    location: "Location",
    role: "Role",
    allLocations: "All Locations",
    allRoles: "All Roles",
    clear: "Clear filters"
  },

  pagination: {
    previous: "Previous",
    next: "Next",
    page: "Page"
  },

  actions: {
    shareTestimony: "Share a Testimony"
  },

  videoShareNotice: "If you'd like to share your video testimonies, please send them to Bro. Augustine WhatsApp number: +918309655233",

  tabs: {
    guinness: {
      label: "Guinness World Record",
      title: "Guinness World Record",
      description: sharedVideoNotice
    },
    lcmclasses: {
      label: "London College of Music (LCM)",
      title: "London College of Music (LCM)",
      description: sharedVideoNotice
    },
    onlineschool: {
      label: "Online Free Course (Keyboard & Guitar)",
      title: "Online Free Course (Keyboard & Guitar)",
      description: sharedVideoNotice
    },
    summercamp: {
      label: "Kids Summer Camp",
      title: "Kids Summer Camp",
      description: sharedVideoNotice
    },
    hallelconference: {
      label: "Hallel Conference",
      title: "Hallel Conference",
      description: sharedVideoNotice
    },
    songbooks: {
      label: "Song Writing Classes",
      title: "Song Writing Classes",
      description: sharedVideoNotice
    },
    bibleschool: {
      label: "Hallel Bible School",
      title: "Hallel Bible School",
      description: sharedVideoNotice
    },
    songsbook: {
      label: "Songs Book",
      title: "Songs Book",
      description: sharedVideoNotice
    },
  },

  categories: {
    all: "All Stories",
    healing: "Healing",
    salvation: "Salvation",
    deliverance: "Deliverance",
    restoration: "Restoration",
    breakthrough: "Breakthrough"
  },

  emptyState: {
    emptyTitle: "No testimonies yet",
    emptyMessage: "Be the first to share how God has worked in your life. Use the form below.",
    emptyVideoTitle: "No video testimonies yet",
    emptyVideoMessage: "Video testimonies will appear here soon.",
    noMatchTitle: "No testimonies found",
    noMatchMessage: "Nothing matches your search or category. Try different words or clear the filters.",
    loadError: "We couldn't load testimonies",
    loadErrorMessage: "Something went wrong on our side. Try again in a moment.",
    tryAgain: "Try again"
  },
  loading: "Loading stories...",
  loadMore: "Load More...",

  form: {
    title: "Share Your Testimony",
    subtitle: "We'd love to hear how God has worked in your life through these events and ministries.",
    videoNotice: sharedVideoNotice,

    nameLabel: "Your Name",
    namePlaceholder: "Enter your name",
    nameRequired: "Name is required",
    nameMinLength: "Name must be at least 2 characters",

    emailLabel: "Email Address",
    emailPlaceholder: "Enter your email",
    emailRequired: "Email is required",
    emailInvalid: "Please enter a valid email address",

    roleLabel: "Your Role",
    rolePlaceholder: "e.g., Participant, Volunteer, Student",
    roleRequired: "Role is required",

    eventLabel: "Event/Ministry",
    eventPlaceholder: "Select an event...",
    eventRequired: "Please select an event or ministry",

    locationLabel: "Location (City, Country)",
    locationPlaceholder: "e.g., Vijayawada, India",
    locationRequired: "Location is required",

    testimonyLabel: "Your Testimony",
    testimonyPlaceholder: "Share your story of how God has worked in your life...",
    testimonyRequired: "Please share your testimony",
    testimonyMinLength: "Testimony must be at least 4 characters",

    profileImageLabel: "Profile Image",
    profileImagePlaceholder: "Upload a profile image (optional)",
    profileImageAriaLabel: "Upload profile image",
    removeProfileImage: "Remove profile image",
    profileImageDrop: "Click or drag & drop one profile image here",
    profileImageHint: "JPG, JPEG, PNG only • Max 3MB",
    optional: "optional",
    fileMax: "file max",
    submitButton: "Submit Testimony",
    submitting: "Submitting...",
    successMessage: "Thank you for sharing your testimony! It will be reviewed before being published.",
    error: "There was an error submitting your testimony. Please try again."
  }
};
