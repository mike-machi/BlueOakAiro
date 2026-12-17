import { ContentError, object } from './content-model.mjs';
import { photoUrl } from './photos.mjs';
export function sectionFlags(env, authorize) {
  return {
    staff_content_enabled: typeof authorize === 'function' && env.STAFF_CONTENT_ENABLED === 'true',
    announcements_content_enabled: typeof authorize === 'function' && env.ANNOUNCEMENTS_CONTENT_ENABLED === 'true',
    public_staff_enabled: env.STAFF_CONTENT_ENABLED === 'true' && env.PUBLIC_STAFF_ENABLED === 'true',
    public_announcements_enabled: env.ANNOUNCEMENTS_CONTENT_ENABLED === 'true' && env.PUBLIC_ANNOUNCEMENTS_ENABLED === 'true',
  };
}
export function createSectionRoutes({ env, getRepo, send, readJson, expected }) {
  const enabled = section => env[`${section.toUpperCase()}_CONTENT_ENABLED`] === 'true';
  const publicEnabled = section => enabled(section) && env[`PUBLIC_${section.toUpperCase()}_ENABLED`] === 'true';
  return {
    async publicRoute(req, res, path) {
      const match = /^\/api\/public\/sections\/(staff|announcements)\/snapshot$/.exec(path);
      if (!match) return false;
      if (req.method !== 'GET') { send(res, 405, {error:{code:'METHOD_NOT_ALLOWED',message:'Use GET.'}}, {Allow:'GET'}); return true; }
      if (!publicEnabled(match[1])) throw new ContentError(503, 'PUBLIC_SECTION_DISABLED', 'Public delivery for this section is not enabled.');
      send(res, 200, { data: await getRepo().readSectionPublic(match[1]) });
      return true;
    },
    // Called ONLY after the parent API has authenticated, checked permissions and the write origin.
    async privateRoute(req, res, path, actor) {
      const match = /^\/api\/admin\/sections\/(staff|announcements)\/snapshot(\/publish)?$/.exec(path);
      if (!match) return false;
      const [,section,publish] = match;
      if (!enabled(section)) throw new ContentError(503, 'SECTION_EDITING_DISABLED', 'Editing for this section has not been enabled.');
      if (!publish && req.method === 'GET') { send(res, 200, {data:await getRepo().readSectionDraft(section)}); return true; }
      if ((!publish && req.method === 'PUT') || (publish && req.method === 'POST')) {
        const body = await readJson(req);
        object(body, publish ? ['expected_revision'] : ['data','expected_revision']);
        const options = { expectedRevision: expected(body), actorId: actor.id };
        const data = publish ? await getRepo().publishSection(section, options) : await getRepo().saveSectionDraft(section, body.data, options);
        send(res, 200, {data}); return true;
      }
      send(res, 405, {error:{code:'METHOD_NOT_ALLOWED',message:publish?'Use POST to publish saved section drafts.':'Use GET or PUT.'}}, {Allow:publish?'POST':'GET, PUT'});
      return true;
    },
    async staffPhotoUsed(id) {
      if (!publicEnabled('staff') || env.PHOTO_UPLOADS_ENABLED !== 'true') return false;
      try { return (await getRepo().readSectionPublic('staff')).staff.some(row => row.image === photoUrl(id)); }
      catch (error) { if (error instanceof ContentError && error.code === 'SECTION_NOT_PUBLISHED') return false; throw error; }
    },
  };
}
