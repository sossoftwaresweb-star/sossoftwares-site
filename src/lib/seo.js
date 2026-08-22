export const SITE_NAME = "SOS Softwares";

export const SITE_URL =
    process.env.SITE_URL ?? "http://localhost:3000";

export const SITE_DESCRIPTION =
    "Desenvolvimento de sistemas web, aplicativos e plataformas digitais sob medida para empresas de todo o Brasil.";

const publicRobots = {
    index: true,
    follow: true,
    googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
    },
};

const privateRobots = {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
    },
};

export function createPageMetadata({
    title,
    description,
    path,
    absoluteTitle = false,
    noIndex = false,
}) {
    const metadataTitle = absoluteTitle
        ? { absolute: title }
        : title;

    if (noIndex) {
        return {
            title: metadataTitle,
            description,
            robots: privateRobots,
        };
    }

    const socialTitle = absoluteTitle
        ? title
        : `${title} | ${SITE_NAME}`;

    return {
        title: metadataTitle,
        description,

        alternates: {
            canonical: path,
        },

        robots: publicRobots,

        openGraph: {
            title: socialTitle,
            description,
            url: path,
            siteName: SITE_NAME,
            locale: "pt_BR",
            type: "website",
        },

        twitter: {
            card: "summary_large_image",
            title: socialTitle,
            description,
        },
    };
}