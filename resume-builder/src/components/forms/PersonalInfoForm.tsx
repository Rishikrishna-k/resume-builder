import { useResume } from '@/context/ResumeContext';
import { User, Mail, Phone, MapPin, Linkedin, Globe, Github } from 'lucide-react';

/**
 * Personal Information Form Component
 * Collects basic contact and profile information
 */
export function PersonalInfoForm() {
  const { state, updatePersonalInfo } = useResume();
  const { personalInfo } = state.resume;

  return (
    <div className="space-y-4">
      {/* Full Name */}
      <div className="form-group">
        <label htmlFor="fullName" className="form-label">
          <User size={12} className="inline mr-1.5" />
          Full Name
        </label>
        <input
          id="fullName"
          type="text"
          className="form-input"
          placeholder="John Doe"
          value={personalInfo.fullName}
          onChange={(e) => updatePersonalInfo({ fullName: e.target.value })}
        />
      </div>

      {/* Email & Phone - Two columns */}
      <div className="grid grid-cols-2 gap-3">
        <div className="form-group">
          <label htmlFor="email" className="form-label">
            <Mail size={12} className="inline mr-1.5" />
            Email
          </label>
          <input
            id="email"
            type="email"
            className="form-input"
            placeholder="john@email.com"
            value={personalInfo.email}
            onChange={(e) => updatePersonalInfo({ email: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label htmlFor="phone" className="form-label">
            <Phone size={12} className="inline mr-1.5" />
            Phone
          </label>
          <input
            id="phone"
            type="tel"
            className="form-input"
            placeholder="(555) 123-4567"
            value={personalInfo.phone}
            onChange={(e) => updatePersonalInfo({ phone: e.target.value })}
          />
        </div>
      </div>

      {/* Location */}
      <div className="form-group">
        <label htmlFor="location" className="form-label">
          <MapPin size={12} className="inline mr-1.5" />
          Location
        </label>
        <input
          id="location"
          type="text"
          className="form-input"
          placeholder="San Francisco, CA"
          value={personalInfo.location}
          onChange={(e) => updatePersonalInfo({ location: e.target.value })}
        />
      </div>

      {/* Social Links */}
      <div className="pt-2 border-t border-border-muted">
        <p className="text-xs text-text-muted mb-3">Social Links (Optional)</p>
        
        <div className="space-y-3">
          <div className="form-group">
            <label htmlFor="linkedIn" className="form-label">
              <Linkedin size={12} className="inline mr-1.5" />
              LinkedIn
            </label>
            <input
              id="linkedIn"
              type="text"
              className="form-input"
              placeholder="linkedin.com/in/johndoe"
              value={personalInfo.linkedIn || ''}
              onChange={(e) => updatePersonalInfo({ linkedIn: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="form-group">
              <label htmlFor="portfolio" className="form-label">
                <Globe size={12} className="inline mr-1.5" />
                Portfolio
              </label>
              <input
                id="portfolio"
                type="text"
                className="form-input"
                placeholder="johndoe.com"
                value={personalInfo.portfolio || ''}
                onChange={(e) => updatePersonalInfo({ portfolio: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="github" className="form-label">
                <Github size={12} className="inline mr-1.5" />
                GitHub
              </label>
              <input
                id="github"
                type="text"
                className="form-input"
                placeholder="github.com/johndoe"
                value={personalInfo.github || ''}
                onChange={(e) => updatePersonalInfo({ github: e.target.value })}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

