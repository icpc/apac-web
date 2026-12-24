"use client";

import React from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { ICPC_APAC } from "@/lib/constants";
import WideContainer from "@/components/common/wide-container";
import styles from "@/app/_styles/footer-styles.module.css";
import { Card, CardContent } from "@/components/ui/card";
import { getAssetUrl } from "@/lib/base-path";
import { getSponsorUrl } from "@/lib/sponsor-utils";

interface SponsorInfo { filename: string; size: number; }
interface SponsorGroup { [name: string]: SponsorInfo }

export function Footer() {
  const [sponsors, setSponsors] = React.useState<SponsorGroup[] | null>(null);

  React.useEffect(() => {
    fetch(getAssetUrl('/pages/championship/current-global-sponsors.json'))
      .then(res => res.json())
      .then((data) => setSponsors(data))
      .catch(console.error);
  }, []);

  return (
    <footer className={styles.footer}>
      <WideContainer>
        <div className={`${styles.footerContainer}`} style={{ maxWidth: '1600px' }}>

          {/* Left Section */}
          <Card className={`${styles.footerDescription}`}>
            <CardContent className="p-6">
              <img
                src={getAssetUrl("/assets/icpc-apac-logo/icpc-apac-logo-new-solid-blue.png")}
                alt={`${ICPC_APAC} Logo`}
                className={styles.footerLogo}
              />
              <p className={styles.footerTitle}>
                {ICPC_APAC}
              </p>
              {/* <p className={styles.footerText}>
              27 February - 02 March 2025
            </p> */}
              {/* <p className={styles.footerText}>
              Hosted by the{" "}
              <strong>
                <a
                  href="https://www.comp.nus.edu.sg/"
                  className={styles.footerLink}
                >
                  National University of Singapore, School of Computing
                </a>
              </strong>
            </p> */}
              {/*
            <p className={styles.footerText}>
              Organized by{" "}
              <strong>
                <a
                  href="https://cence.comp.nus.edu.sg/cence/"
                  className={styles.footerLink}
                >
                  NUS Centre for Nurturing Computing Excellence (CeNCE)
                </a>
              </strong>
            </p> */}
              <div>
                <p>Stay Informed, follow us on
                  <br></br>
                  <a
                    href="https://instagram.com/icpcapac"
                    className={styles.footerLink}
                  >
                    <img
                      src={getAssetUrl("/favicon/instagram-logo.png")}
                      alt="Instagram Logo"
                      className="inline-block w-5 h-5 mr-1"
                    />
                    &nbsp;Instagram
                  </a>
                </p>
                <p className="mt-1">
                  <Link href="/contact-us" className={styles.footerLink}>
                    <Mail className="inline-block w-5 h-5 mr-1" aria-hidden="true" />
                    &nbsp;Contact Us
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Global Sponsors Section */}

          <Card className="col-span-2">
            <CardContent className="h-full w-full">
              <p className={styles.footerTitle + " text-center text-black"}>
                Current ICPC Global Sponsors:
              </p>
              <div className="p-6 flex flex-wrap gap-6 items-center justify-center">
                {sponsors?.map((sponsorObj: SponsorGroup) => {
                  const [name, logo] = Object.entries(sponsorObj)[0] as [string, any];
                  const img = (
                    <img
                      src={getAssetUrl(logo.filename)}
                      alt={name}
                      style={{ width: `${logo.size * 1.6}rem` }}
                      title={name}
                    />
                  );
                  return logo.url ? (
                    <a
                      key={name}
                      href={getSponsorUrl(logo.url)}
                      target="_blank"
                      rel="noopener"
                      className="hover:opacity-80 transition-opacity"
                    >
                      {img}
                    </a>
                  ) : (
                    <span key={name}>{img}</span>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* <div className={styles.footerSponsors}>
            <div className={styles.footerSponsorsGlobal}>
            </div>

            <div className={styles.footerSponsorsTools}>
              <Sponsors type="tools" />
            </div>

          </div> */}
        </div>

        {/* Copyright */}
        <div className={styles.footerCopyright}>
          <p>©{ICPC_APAC}</p>
        </div>
      </WideContainer>
    </footer>
  );
}

export default Footer;
