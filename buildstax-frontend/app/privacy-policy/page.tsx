"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow container mx-auto px-4 py-24 max-w-4xl">
                <h1 className="text-4xl font-bold mb-8 text-gray-900">Privacy Policy</h1>

                <div className="prose prose-lg max-w-none text-gray-700 space-y-6">
                    <p className="lead">
                        Last updated: January 19, 2026
                    </p>

                    <p>
                        At Buildstax, we respect your privacy and are committed to protecting your personal data.
                        This Privacy Policy explains how we look after your personal data when you visit our website
                        and tells you about your privacy rights and how the law protects you.
                    </p>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Important Information and Who We Are</h2>
                        <p>
                            This privacy policy aims to give you information on how Buildstax collects and processes your
                            personal data through your use of this website, including any data you may provide through
                            this website when you sign up for our newsletter, purchase a product or service, or take part
                            in a competition.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. The Data We Collect About You</h2>
                        <p>
                            We may collect, use, store and transfer different kinds of personal data about you which we
                            have grouped together follows:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 mt-4">
                            <li><strong>Identity Data</strong> includes first name, last name, username or similar identifier.</li>
                            <li><strong>Contact Data</strong> includes billing address, delivery address, email address and telephone numbers.</li>
                            <li><strong>Technical Data</strong> includes internet protocol (IP) address, your login data, browser type and version, time zone setting and location, browser plug-in types and versions, operating system and platform, and other technology on the devices you use to access this website.</li>
                            <li><strong>Usage Data</strong> includes information about how you use our website, products and services.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. How We Use Your Personal Data</h2>
                        <p>
                            We will only use your personal data when the law allows us to. Most commonly, we will use your
                            personal data in the following circumstances:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 mt-4">
                            <li>Where we need to perform the contract we are about to enter into or have entered into with you.</li>
                            <li>Where it is necessary for our legitimate interests (or those of a third party) and your interests and fundamental rights do not override those interests.</li>
                            <li>Where we need to comply with a legal obligation.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Data Security</h2>
                        <p>
                            We have put in place appropriate security measures to prevent your personal data from being
                            accidentally lost, used or accessed in an unauthorized way, altered or disclosed. In addition,
                            we limit access to your personal data to those employees, agents, contractors and other
                            third parties who have a business need to know.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Contact Us</h2>
                        <p>
                            If you have any questions about this privacy policy or our privacy practices, please contact us
                            at buildstax.company@gmail.com.
                        </p>
                    </section>
                </div>
            </main>
            <Footer />
        </div>
    );
}
