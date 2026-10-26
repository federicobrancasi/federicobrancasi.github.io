import React from 'react';
import { PERSONAL_INFO, SOCIAL_LINKS } from '@/constants';
import { CV_TEXT_SECTIONS } from './data';
import { CvTextHead, ItemBody, ItemLogo, ItemMeta, ItemTitle, SkillChips } from './parts';

const MAIN = CV_TEXT_SECTIONS.filter((section) => section.id !== 'certifications');
const CERTIFICATIONS = CV_TEXT_SECTIONS.find((section) => section.id === 'certifications');

/** 3 · Like the PDF: two columns. On the left contact, skills, languages and certifications; on the right experience,
 * education, projects and awards. One column on phones, the sidebar after the main part. */
export const CvTextPdf: React.FC = () => (
  <section className="av-cvtext ct ct3" aria-labelledby="av-cvtext-title">
    <CvTextHead />
    <div className="ct3-sheet">
      <div className="ct3-main">
        {MAIN.map((section) => (
          <div key={section.id} className="ct3-section">
            <h3 id={`cv-${section.id}`} className="ct3-h">
              {section.label}
            </h3>
            {section.items.map((item) => (
              <div key={item.key} className="ct3-item cvl-entry">
                <ItemLogo item={item} />
                <div>
                  <div className="ct3-item-head">
                    <ItemTitle item={item} />
                    {item.years && <span className="ct3-years">{item.years}</span>}
                  </div>
                  <ItemMeta item={item} />
                  <ItemBody item={item} />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <aside className="ct3-side">
        <div className="ct3-section">
          <h3 className="ct3-h">Contact</h3>
          <ul className="ct3-contact">
            <li>
              <a href={`mailto:${PERSONAL_INFO.email}`}>{PERSONAL_INFO.email}</a>
            </li>
            {SOCIAL_LINKS.filter((link) => !link.url.startsWith('mailto:')).map((link) => (
              <li key={link.name}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.name} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="ct3-section">
          <h3 id="cv-skills" className="ct3-h">
            Skills
          </h3>
          <SkillChips compact />
        </div>
        {CERTIFICATIONS && (
          <div className="ct3-section">
            <h3 id="cv-certifications" className="ct3-h">
              Certifications
            </h3>
            <ul className="ct3-certs">
              {CERTIFICATIONS.items.map((item) => (
                <li key={item.key} className="cvl-entry">
                  <ItemLogo item={item} />
                  <span>
                    <span className="ct3-cert-title">{item.title}</span>
                    <span className="ct-meta">
                      {item.org}
                      {item.when ? `, ${item.when}` : ''}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  </section>
);
