import { Helmet } from 'react-helmet-async';

const SITE_URL = 'https://chitt-hirpara-portfolio.vercel.app';
const DEFAULT_IMAGE = `${SITE_URL}/images/chitt-3.png`;
const DEFAULT_AUTHOR = 'Chitt Hirpara';
const DEFAULT_DESCRIPTION =
  'Personal portfolio of Chitt Hirpara — Lead Software Engineer & AI Developer. Explore projects, experience, and interactive labs.';

export default function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  name = DEFAULT_AUTHOR,
  type = 'website',
  image = DEFAULT_IMAGE,
  path = '',
}) {
  const defaultTitle = 'Chitt Hirpara | Software Engineer & Developer Portfolio';
  const finalTitle = title ? `${title} | Chitt Hirpara` : defaultTitle;
  const resolvedImage = image.startsWith('http')
    ? image
    : `${SITE_URL}${image.startsWith('/') ? '' : '/'}${image}`;
  const currentPath =
    path || (typeof window !== 'undefined' ? window.location.pathname : '/');
  const canonicalUrl = `${SITE_URL}${currentPath === '/' ? '' : currentPath}`;

  return (
    <Helmet>
      {/* Standard metadata tags */}
      <title>{finalTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook / LinkedIn tags */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={DEFAULT_AUTHOR} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={resolvedImage} />

      {/* Twitter / X tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:creator" content={name} />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={resolvedImage} />
    </Helmet>
  );
}
