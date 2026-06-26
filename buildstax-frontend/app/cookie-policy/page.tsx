"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export default function CookiePolicy() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow container mx-auto px-4 py-24 max-w-4xl">
                <h1 className="text-4xl font-bold mb-8 text-gray-900">Cookie Policy</h1>

                <div className="prose prose-lg max-w-none text-gray-700 space-y-6">
                    <p className="lead">
                        Last updated: January 19, 2026
                    </p>

                    <p>
                        This Cookie Policy explains what Cookies are and how We use them. You should read this policy so You can understand what type of cookies We use, or the information We collect using Cookies and how that information is used.
                    </p>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. What are Cookies?</h2>
                        <p>
                            Cookies are small files that are placed on Your computer, mobile device or any other device by a website, containing the details of Your browsing history on that website among its many uses.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. The Types of Cookies We Use</h2>
                        <p>
                            Cookies can be "Persistent" or "Session" Cookies. Persistent Cookies remain on Your personal computer or mobile device when You go offline, while Session Cookies are deleted as soon as You close Your web browser.
                        </p>
                        <ul className="list-disc pl-6 space-y-2 mt-4">
                            <li>
                                <strong>Necessary / Essential Cookies</strong>: These Cookies are essential to provide You with services available through the Website and to enable You to use some of its features.
                            </li>
                            <li>
                                <strong>Functionality Cookies</strong>: These Cookies allow us to remember choices You make when You use the Website, such as remembering your login details or language preference.
                            </li>
                            <li>
                                <strong>Tracking and Performance Cookies</strong>: These Cookies are used to track information about traffic to the Website and how users use the Website. The information gathered may indirectly identify a user.
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Your Choices Regarding Cookies</h2>
                        <p>
                            If You prefer to avoid the use of Cookies on the Website, first You must disable the use of Cookies in your browser and then delete the Cookies saved in your browser associated with this website. You may use this option for preventing the use of Cookies at any time.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Contact Us</h2>
                        <p>
                            If you have any questions about this Cookie Policy, You can contact us at buildstax.company@gmail.com.
                        </p>
                    </section>
                </div>
            </main>
            <Footer />
        </div>
    );
}
