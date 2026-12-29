#!/usr/bin/env node
/**
 * Regression tests for issue #16:
 * undoing a marker addition must give the next added marker the number the
 * undone one had, instead of skipping ahead.
 */

const {
    describe, it,
    assertEqual, assertDeepEqual
} = require('../testFramework.cjs');


const ids = (doc) => doc.m_markers.map(m => m.id);

describe('Issue #16: marker counter after undo/redo', () => {
    it('Undo of an added marker reuses its number for the next marker', () => {
        const doc = new WaveDocument();
        doc.m_sampleCount = 10;

        doc.addMarker(1);
        doc.addMarker(2);
        assertEqual(doc.addMarker(3), 3);

        doc.undo();
        assertDeepEqual(ids(doc), [1, 2]);

        assertEqual(doc.addMarker(4), 3, 'Next marker should be numbered 3 again');
        assertDeepEqual(ids(doc), [1, 2, 3]);
    });

    it('Undo of the only marker starts numbering again at 1', () => {
        const doc = new WaveDocument();
        doc.m_sampleCount = 10;

        doc.addMarker(1);
        doc.undo();
        assertEqual(doc.m_markers.length, 0);
        assertEqual(doc.addMarker(2), 1);
    });

    it('Redo of an added marker keeps numbering after the restored marker', () => {
        const doc = new WaveDocument();
        doc.m_sampleCount = 10;

        doc.addMarker(1);
        doc.addMarker(2);
        doc.undo();
        doc.redo();
        assertDeepEqual(ids(doc), [1, 2]);
        assertEqual(doc.addMarker(3), 3);
        assertDeepEqual(ids(doc), [1, 2, 3]);
    });

    it('Undo of a deleted marker restores the previous numbering', () => {
        const doc = new WaveDocument();
        doc.m_sampleCount = 10;

        doc.addMarker(1);
        doc.addMarker(2);
        doc.addMarker(3);
        doc.subMarkerById(2);
        assertDeepEqual(ids(doc), [1, 2]);

        doc.undo();
        assertDeepEqual(ids(doc), [1, 2, 3]);
        assertEqual(doc.addMarker(4), 4);
    });
});

module.exports = {};
