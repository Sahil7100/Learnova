import { Material } from "../models/material.models.js";
import { Progress } from "../models/progress.models.js";

/**
 * Computes overall and per-subject learning progress for a user.
 */
export const getUserProgressSummary = async (userId) => {
    const [materials, progressDocs] = await Promise.all([
        Material.find().select("_id subject type title").lean(),
        Progress.find({ user: userId }).lean(),
    ]);

    const progressByMaterial = new Map(
        progressDocs.map((doc) => [doc.material.toString(), doc])
    );

    const subjectStats = new Map();
    let completedCount = 0;
    let bookmarkedCount = 0;

    for (const mat of materials) {
        const entry = progressByMaterial.get(mat._id.toString());
        const isCompleted = Boolean(entry?.completed);
        const isBookmarked = Boolean(entry?.bookmarked);

        if (isCompleted) completedCount += 1;
        if (isBookmarked) bookmarkedCount += 1;

        const current = subjectStats.get(mat.subject) || {
            subject: mat.subject,
            total: 0,
            completed: 0,
        };
        current.total += 1;
        if (isCompleted) current.completed += 1;
        subjectStats.set(mat.subject, current);
    }

    const totalMaterials = materials.length;
    const completionPercentage =
        totalMaterials > 0 ? Math.round((completedCount / totalMaterials) * 100) : 0;

    const subjectBreakdown = Array.from(subjectStats.values())
        .map((item) => ({
            ...item,
            percentage:
                item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0,
        }))
        .sort((a, b) => a.subject.localeCompare(b.subject));

    return {
        summary: {
            totalMaterials,
            completedCount,
            bookmarkedCount,
            completionPercentage,
            subjectBreakdown,
        },
        progressByMaterial,
    };
};
