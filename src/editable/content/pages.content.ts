import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: 'Quality articles, business insights, and expert content',
      description: 'Explore well-crafted articles, business listings, and expert-curated content across technology, business, health, and more.',
      openGraphTitle: 'Quality articles, business insights, and expert content',
      openGraphDescription: 'Discover articles, business listings, and expert-curated content on topics that matter.',
      keywords: ['articles', 'business listings', 'expert content', 'content platform'],
    },
    hero: {
      badge: 'Latest articles and insights',
      title: ['Your trusted source for', 'quality content and insights.'],
      description: 'Explore well-researched articles, expert insights, and curated content across technology, business, education, and more.',
      primaryCta: { label: 'Read latest articles', href: '/article' },
      secondaryCta: { label: 'Browse categories', href: '/classified' },
      searchPlaceholder: 'Search articles, topics, categories...',
      focusLabel: 'Focus',
      featureCardBadge: 'latest cover rotation',
      featureCardTitle: 'Latest posts shape the visual identity of the homepage.',
      featureCardDescription: 'Recent images and stories stay at the center of the experience.',
    },
    intro: {
      badge: 'About the platform',
      title: 'A platform built for sharing knowledge and connecting communities.',
      paragraphs: [
        'We bring together expert-written articles, business listings, and community content in one accessible platform.',
        'Whether you are looking for the latest in technology, business strategies, or educational resources, you will find quality content here.',
        'Our contributors share real insights and practical knowledge across a wide range of topics.',
      ],
      sideBadge: 'At a glance',
      sidePoints: [
        'Expert-curated articles across multiple categories.',
        'Business listings and professional directory.',
        'Community-driven content with quality standards.',
        'Easy navigation and category-based browsing.',
      ],
      primaryLink: { label: 'Browse articles', href: '/article' },
      secondaryLink: { label: 'View categories', href: '/classified' },
    },
    cta: {
      badge: 'Join the community',
      title: 'Share your expertise with readers worldwide.',
      description: 'Contribute articles, submit listings, and connect with a growing community of readers and content creators.',
      primaryCta: { label: 'Start Writing', href: '/create' },
      secondaryCta: { label: 'Contact Us', href: '/contact' },
    },
    taskSection: {
      heading: 'Latest {label}',
      descriptionSuffix: 'Browse the newest posts in this section.',
    },
  },
  about: {
    badge: 'Our Mission',
    title: 'Delivering quality content that informs and inspires.',
    description: `${slot4BrandConfig.siteName} is dedicated to providing a platform where quality content meets community engagement. We curate and publish articles across diverse topics to help readers stay informed.`,
    paragraphs: [
      'Our editorial team works with contributors from various industries to bring you well-researched, practical, and insightful content.',
      'From technology trends to business strategies, from health tips to educational resources, we cover the topics that matter to our readers.',
    ],
    values: [
      {
        title: 'Quality First',
        description: 'Every article is reviewed for accuracy, relevance, and value before publication to ensure readers get trustworthy content.',
      },
      {
        title: 'Community Driven',
        description: 'We welcome contributions from experts, professionals, and enthusiasts who want to share their knowledge with a wider audience.',
      },
      {
        title: 'Easy Discovery',
        description: 'Our category-based organization and powerful search make it simple to find exactly what you are looking for.',
      },
    ],
  },
  contact: {
    eyebrow: `Get in Touch`,
    title: 'We would love to hear from you.',
    description: 'Whether you want to contribute content, report an issue, or explore partnership opportunities, reach out and our team will respond promptly.',
    formTitle: 'Send us a message',
  },
  search: {
    metadata: {
      title: 'Search',
      description: 'Search articles, business listings, and content across all categories.',
    },
    hero: {
      badge: 'Search our content',
      title: 'Find articles, listings, and resources.',
      description: 'Use keywords, categories, and content types to discover the content you need.',
      placeholder: 'Search by keyword, topic, or category',
    },
    resultsTitle: 'Latest content',
  },
  create: {
    metadata: {
      title: 'Create',
      description: 'Create and submit new content for publication.',
    },
    locked: {
      badge: 'Contributor access',
      title: 'Login to start writing.',
      description: 'Sign in to access the content creation workspace and submit articles for publication.',
    },
    hero: {
      badge: 'Content workspace',
      title: 'Create and publish your content.',
      description: 'Choose your content type, add details, and submit well-crafted articles with images and supporting information.',
    },
    formTitle: 'Content details',
    submitLabel: 'Submit for review',
    successTitle: 'Content submitted successfully.',
  },
  auth: {
    login: {
      metadataDescription: 'Login to your account.',
      badge: 'Member access',
      title: 'Welcome back.',
      description: 'Login to continue writing, managing your submissions, and engaging with the community.',
      formTitle: 'Login',
      submitLabel: 'Continue',
      noAccount: 'No account found. Create an account first.',
      success: 'Login successful. Redirecting...',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Create your account.',
      badge: 'Join the community',
      title: 'Create your account and start contributing.',
      description: 'Join our community of writers and content creators. Share your expertise with readers worldwide.',
      formTitle: 'Create account',
      submitLabel: 'Create account',
      passwordShort: 'Password must be at least 4 characters.',
      success: 'Account created successfully. Redirecting...',
      loginCta: 'Login',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Related articles',
      fallbackTitle: 'Article details',
    },
    listing: {
      relatedTitle: 'Related listings',
      fallbackTitle: 'Listing details',
    },
    image: {
      relatedTitle: 'Related visuals',
      fallbackTitle: 'Image details',
    },
    profile: {
      relatedTitle: 'Suggested profiles',
      fallbackDescription: 'Profile details will appear here once available.',
      visitButton: 'Visit Official Site',
    },
  },
} as const
