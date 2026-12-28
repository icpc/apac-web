import { getAssetUrl } from "@/lib/base-path";

export const modifyHtmlContent = (htmlContent: string): string => {
    let updated = htmlContent.replace(
        /<h([12])(.*?)id="(.*?)"(.*?)>(.*)<\/h\1>/g,
        `<h$1$2id="$3"$4>
            $5
            <a href="#$3" class="header-link">
                <i class="ti ti-link" aria-hidden="true"></i>
                <span class="tooltip" style="top: -20px;">
                    Get url to this section
                </span>
            </a>
        </h$1>`
    );

    // Prefix asset, pages, and favicon paths in src and href attributes with getAssetUrl
    updated = updated.replace(
        /(src|href)=["']\/(assets|pages|favicon)\/([^"']+)["']/g,
        (match, attr, folder, path) => `${attr}="${getAssetUrl(`/${folder}/${path}`)}"`
    );

    return updated;
};

export default modifyHtmlContent;
