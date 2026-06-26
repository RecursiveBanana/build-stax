"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export default function TermsAndConditions() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow container mx-auto px-4 py-24 max-w-4xl">
                <h1 className="text-4xl font-bold mb-8 text-gray-900">Terms and Conditions</h1>

                <div className="prose prose-lg max-w-none text-gray-700 space-y-6">
                    <p className="lead">
                        Last updated: January 19, 2026
                    </p>

                    <p>
                        Please read these terms and conditions carefully before using Our Service.
                    </p>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Interpretation and Definitions</h2>
                        <p>
                            The words of which the initial letter is capitalized have meanings defined under the following conditions.
                            The following definitions shall have the same meaning regardless of whether they appear in singular or in plural.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Acknowledgment</h2>
                        <p>
                            These are the Terms and Conditions governing the use of this Service and the agreement that operates
                            between You and the Company. These Terms and Conditions set out the rights and obligations of all users
                            regarding the use of the Service.
                        </p>
                        <p className="mt-4">
                            Your access to and use of the Service is conditioned on Your acceptance of and compliance with these
                            Terms and Conditions. These Terms and Conditions apply to all visitors, users and others who access or use the Service.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. User Accounts</h2>
                        <p>
                            When You create an account with Us, You must provide Us information that is accurate, complete, and current
                            at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination
                            of Your account on Our Service.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Intellectual Property</h2>
                        <p>
                            The Service and its original content (excluding Content provided by You or other users), features and
                            functionality are and will remain the exclusive property of the Company and its licensors.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Termination</h2>
                        <p>
                            We may terminate or suspend Your Account immediately, without prior notice or liability, for any reason
                            whatsoever, including without limitation if You breach these Terms and Conditions. Upon termination,
                            Your right to use the Service will cease immediately.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Limitation of Liability</h2>
                        <p>
                            Notwithstanding any damages that You might incur, the entire liability of the Company and any of its
                            suppliers under any provision of this Terms and Your exclusive remedy for all of the foregoing shall
                            be limited to the amount actually paid by You through the Service or 100 USD if You haven't purchased
                            anything through the Service.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Changes to These Terms and Conditions</h2>
                        <p>
                            We reserve the right, at Our sole discretion, to modify or replace these Terms at any time. If a revision
                            is material We will make reasonable efforts to provide at least 30 days' notice prior to any new terms
                            taking effect. What constitutes a material change will be determined at Our sole discretion.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Contact Us</h2>
                        <p>
                            If you have any questions about these Terms and Conditions, You can contact us at buildstax.company@gmail.com.
                        </p>
                    </section>
                </div>
            </main>
            <Footer />
        </div>
    );
}
